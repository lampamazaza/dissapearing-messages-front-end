import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { initMessengerService } from "@/services/messaging";
import { initMessengerTransportService } from "@/transport/messages";
import { initMessageCryptoService } from "@/services/messageCryptoService";
import { initMessagesUpdatesService } from "@/services/updatesService";
import { getCurrentHashValue, normalizeByKey } from "./utils";
import { Message, User } from "@/types/api";
import { MessengerChat } from "./types";
import baton from "@/services/baton";

type MessengerContextValue = {
  chats: MessengerChat[];
  messages: Message[];
  currentCorrespondent: MessengerChat | undefined;
  sendMessage: (message: string) => Promise<void>;
};

export const MessengerContext = createContext<MessengerContextValue | null>(
  null
);

export function MessengerContextProvider({
  currentUser,
  privateKey,
  resetOnAuthTokenExpired,
  children,
}: {
  currentUser: User;
  privateKey: Uint8Array;
  resetOnAuthTokenExpired: () => void;
  children: ReactNode;
}) {
  const { messageEncryptionService, msgService } = useMemo(() => {
    const messageEncryptionService = initMessageCryptoService({
      currentUserPrivateKey: privateKey,
    });
    const msgService = initMessengerService({
      transportService: initMessengerTransportService({
        onAuthFail: resetOnAuthTokenExpired,
      }),
      messageEncryptionService,
    });
    return { messageEncryptionService, msgService };
  }, [privateKey, resetOnAuthTokenExpired]);

  const [activeKey, setActiveKey] = useState(getCurrentHashValue());
  const [chats, setChats] = useState<Record<string, MessengerChat>>({});
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [isInited, setIsInited] = useState(false);

  // Latest values for socket handlers, which outlive a single render.
  const activeKeyRef = useRef(activeKey);
  const chatsRef = useRef(chats);
  activeKeyRef.current = activeKey;
  chatsRef.current = chats;

  useEffect(() => {
    const onHashChange = () => setActiveKey(getCurrentHashValue());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const initStarted = useRef(false);
  useEffect(() => {
    if (initStarted.current) return;
    initStarted.current = true;

    (async () => {
      try {
        const alias = new URLSearchParams(window.location.search).get("m");
        const loadedChats =
          (await msgService.getChatsByUserId()) as MessengerChat[];
        let currentChatMessages: Message[] = [];
        let currentChatId = "";
        if (alias) {
          const existing = loadedChats.find(({ user }) => user.alias === alias);
          if (!existing) {
            // Unknown guy
            const user = await msgService.getUserByAlias(alias);
            if (user) {
              const { chatId } = await msgService.openChat(user.publicKey);
              loadedChats.unshift({
                chatId,
                user: {
                  id: user.id,
                  name: user.name,
                  publicKey: user.publicKey,
                  alias,
                },
                publicKey: user.publicKey,
                lastMessage: {
                  text: `Type smth to ${user.name}`,
                },
              });
              currentChatId = chatId;
            } else {
              baton.error(`User ${alias} doesn't exist`);
            }
          } else {
            currentChatMessages = await msgService.getMessagesInChat(
              existing.chatId,
              existing.publicKey
            );
            currentChatId = existing.chatId;
          }
        }

        setChats(normalizeByKey(loadedChats, "chatId"));
        setMessages(currentChatId ? { [currentChatId]: currentChatMessages } : {});
        setIsInited(true);
        if (currentChatId) {
          window.location.hash = currentChatId;
        }
      } catch (error) {
        console.error(error);
      }
    })();
  }, [msgService]);

  const setLastMessage = useCallback(
    (chatId: string, lastMessage: MessengerChat["lastMessage"]) => {
      setChats((value) => ({
        ...value,
        [chatId]: { ...value[chatId], lastMessage },
      }));
    },
    []
  );

  const onUpdate = useCallback(
    async (message: Message) => {
      try {
        const { chatId, sender: publicKey } = message;
        if (chatId === activeKeyRef.current) {
          setMessages((value) => ({
            ...value,
            [chatId]: (value[chatId] ?? []).concat([message]),
          }));
          setLastMessage(chatId, message);
        } else if (!chatsRef.current[chatId]) {
          // Unknown guy
          const { name, alias } = await msgService.getUserbyPublicKey(
            publicKey
          );
          const newChat = {
            chatId,
            user: { name, publicKey, alias },
            publicKey,
            lastMessage: message,
          } as MessengerChat;
          setChats((value) => ({ ...value, [chatId]: newChat }));
        } else {
          setLastMessage(chatId, message);
        }
      } catch (error) {
        console.error(error);
      }
    },
    [msgService, setLastMessage]
  );

  useEffect(
    () =>
      initMessagesUpdatesService({
        onUpdate,
        messageEncryptionService,
        userIdentifier: currentUser.publicKey,
      }),
    [onUpdate, messageEncryptionService, currentUser.publicKey]
  );

  useEffect(() => {
    const correspondent = chatsRef.current[activeKey];
    if (!isInited || !correspondent) return;
    let stale = false;
    msgService
      .getMessagesInChat(activeKey, correspondent.publicKey)
      .then((newMessages) => {
        if (!stale) {
          setMessages((value) => ({ ...value, [activeKey]: newMessages }));
        }
      })
      .catch(console.error);
    return () => {
      stale = true;
    };
  }, [isInited, activeKey, msgService]);

  const sendMessage = useCallback(
    async (message: string) => {
      const chatId = activeKeyRef.current;
      const { publicKey: toPublicKey } = chatsRef.current[chatId];
      const result = await msgService.sendMessage({
        chatId,
        toPublicKey,
        message,
      });
      result.text = message;

      setMessages((value) => ({
        ...value,
        [chatId]: (value[chatId] ?? []).concat(result),
      }));
      setLastMessage(chatId, result);
    },
    [msgService, setLastMessage]
  );

  const value = useMemo<MessengerContextValue>(
    () => ({
      chats: Object.values(chats),
      messages: messages[activeKey] ?? [],
      currentCorrespondent: chats[activeKey],
      sendMessage,
    }),
    [chats, messages, activeKey, sendMessage]
  );

  return (
    <MessengerContext.Provider value={value}>
      {children}
    </MessengerContext.Provider>
  );
}

export function useMessenger() {
  const context = useContext(MessengerContext);
  if (!context) {
    throw new Error("useMessenger must be used within MessengerContextProvider");
  }
  return context;
}
