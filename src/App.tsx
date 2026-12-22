import { Authentication } from "@/components/Authentication";
import {
  useAuthenticationContext,
  AUTH_STATUS,
} from "./components/Authentication/AuthenticationContext/AuthenticationContext";
import { Spinner } from "./components/Spinner";
import { Messenger } from "./components/Messenger";
import { MessengerContextProvider } from "./components/MessengerContext/MessengerContext";

const App = () => {
  const {
    currentUser,
    authenticate,
    createUser,
    status,
    privateKey,
    resetOnAuthTokenExpired,
    unlockWithPasscode,
  } = useAuthenticationContext();

  if (status === AUTH_STATUS.AUTHENTICATED && currentUser && privateKey) {
    return (
      <MessengerContextProvider
        currentUser={currentUser}
        privateKey={privateKey}
        resetOnAuthTokenExpired={resetOnAuthTokenExpired}
      >
        <Messenger />
      </MessengerContextProvider>
    );
  }

  if (status === AUTH_STATUS.TRYING_TO_AUTHENTICATE) {
    return (
      <div className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <Spinner />
      </div>
    );
  }

  return (
    <Authentication
      createUser={createUser}
      authenticate={authenticate}
      unlockWithPasscode={unlockWithPasscode}
      needToUnlockOnly={currentUser !== null}
    />
  );
};

export default App;
