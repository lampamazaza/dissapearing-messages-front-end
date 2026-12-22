import { ft } from "@/utils/ft";
import { MSG_ROOT, CHATS_ROOT, USERS_ROOT } from "@/constants/apiPaths";
import { Chat, User, Message, MessagesPollingUpdates } from "@/types/api";

export interface IMessageTransport {
  getChatsByUserId: () => Promise<Chat[]>;
  // pollingSubscriber: () => Promise<MessagesPollingUpdates>;
  getMessagesInChat: (chatId: string) => Promise<Message[]>;
  openChat: (toPublicKey: string) => Promise<{ chatId: string }>;
  getUserByAlias: (alias: string) => Promise<User>;
  sendMessage: (payload: {
    chatId: string;
    message: string;
  }) => Promise<Message>;
  getUserbyPublicKey: (publicKey: string) => Promise<User>;
}

export function initMessengerTransportService({
  onAuthFail,
}: {
  onAuthFail: () => void;
}): IMessageTransport {
  async function getChatsByUserId() {
    const response = await ft(CHATS_ROOT);

    if (response.status === 401) {
      onAuthFail();
      return;
    }

    return response.json();
  }

  async function getUserByAlias(alias) {
    const response = await ft(`${USERS_ROOT}/${alias}`);

    if (response.status === 401) {
      onAuthFail();
      return;
    }
    if (response.status === 404) {
      return null;
    }
    return response.json();
  }

  async function getUserbyPublicKey(publicKey) {
    const response = await ft(`${USERS_ROOT}/byPublicKey/${publicKey}`);
    if (response.status === 401) {
      onAuthFail();
      return;
    }
    return response.json();
  }

  async function openChat(toPublicKey: string) {
    const response = await ft(CHATS_ROOT, {
      method: "POST",
      body: JSON.stringify({ toPublicKey }),
    });
    if (response.status === 401) {
      onAuthFail();
      return;
    }
    return response.json();
  }

  async function getMessagesInChat(chatId) {
    const response = await ft(`${MSG_ROOT}/${chatId}`);
    if (response.status === 401) {
      onAuthFail();
      return;
    }
    return response.json();
  }

  async function sendMessage(payload: { chatId: string; message: string }) {
    const response = await ft(MSG_ROOT, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (response.status === 401) {
      onAuthFail();
      return;
    }
    return response.json();
  }


  return {
    getChatsByUserId,
    getMessagesInChat,
    openChat,
    sendMessage,
    getUserByAlias,
    getUserbyPublicKey,
  };
}
