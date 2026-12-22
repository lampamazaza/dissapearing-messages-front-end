import { ConversationList } from "@/components/ConversationList";
import { Menu } from "@/components/Menu";
import { ChatWindow } from "@/components/ChatWindow";
import { useMessenger } from "@/components/MessengerContext";
import { useAuthenticationContext } from "../Authentication/AuthenticationContext/AuthenticationContext";

export const Messenger = () => {
  const { chats, messages, sendMessage, currentCorrespondent } = useMessenger();
  const { currentUser, logout } = useAuthenticationContext();

  if (!currentUser) return null;

  return (
    <div className="grid h-screen overflow-hidden grid-cols-1 grid-rows-mobile d:grid-cols-desktop d:grid-rows-desktop">
      <div
        className={`${
          currentCorrespondent ? "order-2" : "order-1"
        } d:order-none`}
      >
        <Menu>
          <ConversationList
            chats={chats}
            currentUser={currentUser}
            currentCorrespondent={currentCorrespondent}
            logout={logout}
          />
        </Menu>
      </div>
      <div
        className={`${
          currentCorrespondent ? "order-1" : "order-2"
        } d:order-none`}
      >
        {currentCorrespondent && (
          <ChatWindow
            messages={messages}
            currentCorrespondent={currentCorrespondent}
            currentUser={currentUser}
            sendMessage={sendMessage}
          />
        )}
      </div>
    </div>
  );
};
