import { ConversationItem } from "@/components/ConversationItem";
import { Button } from "@/components/Button";
import { NoChats } from "./NoChats";
import baton from "@/services/baton";
import { copyToClipboard } from "@/utils/copyToClipboard";
import { isMobile } from "@/utils/isMobile";
import { shareNative } from "@/utils/shareNative";
import type { MessengerChat } from "@/components/MessengerContext/types";
import type { User } from "@/types/api";

export const ConversationList = (props: {
  currentUser: User;
  chats: MessengerChat[];
  currentCorrespondent?: MessengerChat;
  logout: () => Promise<void>;
}) => {
  const canShareNative = isMobile() && !!window.navigator.share;

  const share = async () => {
    const link = window.location.origin + "/?m=" + props.currentUser.alias;
    if (canShareNative) {
      try {
        await shareNative(link);
      } catch {
        baton.error("Failed to share");
      }
    } else {
      await copyToClipboard(link);
      baton.success("Share link copied");
    }
  };

  return (
    <div className="h-screen pb-32">
      {props.chats.length > 0 ? (
        props.chats.map(({ chatId, user: { name, alias }, lastMessage }) => (
          <ConversationItem
            key={chatId}
            name={name}
            lastMessage={lastMessage?.text}
            chatId={chatId}
            isActive={props.currentCorrespondent?.chatId === chatId}
            alias={alias}
          />
        ))
      ) : (
        <NoChats />
      )}
      <div className="flex justify-center p-8 absolute bottom-0 left-0 right-0 gap-8 flex-col">
        <Button onClick={share}>
          {canShareNative ? "Share chat link" : "Copy chat link"}
        </Button>
        <Button onClick={props.logout}>Logout</Button>
      </div>
    </div>
  );
};
