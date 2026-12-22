import { Chat, User, Message } from "@/types/api";
import { IMessageTransport } from "@/transport/messages";
import { IMessageEncryptionService } from "@/services/messageCryptoService";

interface IMessageService {
  getChatsByUserId: () => Promise<Chat[]>;
  getMessagesInChat: (
    chatId: string,
    correspondentPublicKey: string
  ) => Promise<Message[]>;
  openChat: (toPublicKey: string) => Promise<{ chatId: string }>;
  getUserByAlias: (alias: string) => Promise<User>;
  sendMessage: (user) => Promise<Message>;
  getUserbyPublicKey: (publicKey: string) => Promise<User>;
}

export function initMessengerService({
  transportService,
  messageEncryptionService,
}: {
  transportService: IMessageTransport;
  messageEncryptionService: IMessageEncryptionService;
}): IMessageService {
  async function getChatsByUserId() {
    const chats = await transportService.getChatsByUserId();
    chats.forEach((chat) => {
      chat.lastMessage.text = messageEncryptionService.decrypt(
        chat.lastMessage.text,
        chat.publicKey
      );
    });

    return chats;
  }
  async function getUserByAlias(alias) {
    return transportService.getUserByAlias(alias);
  }

  async function getUserbyPublicKey(publicKey) {
    return transportService.getUserbyPublicKey(publicKey);
  }

  async function openChat(toPublicKey: string) {
    return transportService.openChat(toPublicKey);
  }

  async function getMessagesInChat(chatId, correspondentPublicKey) {
    const messages = await transportService.getMessagesInChat(chatId);
    messages.forEach((message) => {
      message.text = messageEncryptionService.decrypt(
        message.text,
        correspondentPublicKey
      );
    });
    return messages;
  }

  async function sendMessage(payload: {
    chatId: string;
    toPublicKey: string;
    message: string;
  }) {
    return transportService.sendMessage({
      chatId: payload.chatId,
      message: messageEncryptionService.encrypt(
        payload.message,
        payload.toPublicKey
      ),
    });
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
