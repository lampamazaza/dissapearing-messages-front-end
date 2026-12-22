import { Chat } from "@/types/api";

type TemporalChat = Omit<Chat, "lastMessage"> & {
  lastMessage: { text: string };
};

export type MessengerChat = TemporalChat | Chat;
