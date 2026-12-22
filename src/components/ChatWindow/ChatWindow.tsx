import { useEffect, useRef } from "react";
import { Message as MessageComponent } from "@/components/Message";
import { ControlPanel } from "@/components/ControlPanel";
import { UserPanel } from "@/components/UserPanel";
import type { User, Message } from "@/types/api";
import type { MessengerChat } from "@/components/MessengerContext/types";

export const ChatWindow = (props: {
  currentUser: User;
  messages: Message[];
  currentCorrespondent: MessengerChat;
  sendMessage: (message: string) => Promise<void>;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [props.messages]);

  return (
    <div className="flex flex-col h-screen">
      <UserPanel name={props.currentCorrespondent.user.name} />
      <div
        ref={containerRef}
        style={{
          height: "calc(100vh - 140px)",
        }}
        className="bg-main flex flex-1 flex-col overflow-scroll bg-white border-gray-200 p-20 scrollbar-hide"
      >
        {props.messages.map(({ id, text, sender, sentAt }, i) => {
          const isMine = props.currentCorrespondent.publicKey !== sender;
          const name = isMine
            ? props.currentUser.name
            : props.currentCorrespondent.user.name;
          return (
            <MessageComponent
              key={id ?? i}
              text={text}
              name={name}
              date={sentAt}
              isMine={isMine}
            />
          );
        })}
      </div>
      <ControlPanel onSend={props.sendMessage} />
    </div>
  );
};
