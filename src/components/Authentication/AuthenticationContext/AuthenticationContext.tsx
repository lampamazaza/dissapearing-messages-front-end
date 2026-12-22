import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUser,
  getAuthenticationData,
  authenticate,
  login,
  logout,
} from "./api";
import { keysStorageService } from "@/services/keysStorageService";
import {
  generateKeyPair,
  keyToPortable,
  encodePrivateKey,
  decodePrivateKey,
  decryptBackEndMessage,
} from "@/services/cryptoService";
import { User } from "@/types/api";
import baton from "@/services/baton";

export enum AUTH_STATUS {
  TRYING_TO_AUTHENTICATE,
  AUTHENTICATED,
  NON_AUTHENTICATED,
  ENTER_PASS,
}

type AuthenticationContextValue = {
  createUser: (payload: {
    alias: string;
    name: string;
    passcode: string;
  }) => Promise<User>;
  authenticate: (payload: {
    alias: string;
    passcode: string;
  }) => Promise<{ user: User }>;
  logout: () => Promise<void>;
  resetOnAuthTokenExpired: () => void;
  unlockWithPasscode: (payload: { passcode: string }) => void;
  currentUser: User | null;
  status: AUTH_STATUS;
  privateKey: Uint8Array | null;
};

export const AuthenticationContext =
  createContext<AuthenticationContextValue | null>(null);

export function AuthenticationContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [privateKey, setPrivateKey] = useState<Uint8Array | null>(null);
  const [status, setStatus] = useState<AUTH_STATUS>(
    AUTH_STATUS.TRYING_TO_AUTHENTICATE
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = await login();
        if (cancelled) return;
        if (user) {
          setCurrentUser(user);
          setStatus(AUTH_STATUS.ENTER_PASS);
        } else {
          setStatus(AUTH_STATUS.NON_AUTHENTICATED);
        }
      } catch (error) {
        console.error((error as Error).message);
        if (!cancelled) setStatus(AUTH_STATUS.NON_AUTHENTICATED);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const tryCreateUser = useCallback(
    async ({
      name,
      alias,
      passcode,
    }: {
      alias: string;
      name: string;
      passcode: string;
    }): Promise<User> => {
      const { publicKey, privateKey } = await generateKeyPair();
      const portableFormatPublicKey = await keyToPortable(publicKey);
      const createdUser = await createUser({
        name,
        alias,
        publicKey: portableFormatPublicKey,
      });
      keysStorageService.saveKeyPair(alias, {
        publicKey: portableFormatPublicKey,
        encryptedPrivateKey: await encodePrivateKey(privateKey, passcode),
      });
      return createdUser as User;
    },
    []
  );

  const tryAuthenticate = useCallback(
    async ({ alias, passcode }: { alias: string; passcode: string }) => {
      // get keypair from localstorage
      const { publicKey, encryptedPrivateKey } =
        keysStorageService.getKeyPair(alias);
      const myPrivateKey = decodePrivateKey(encryptedPrivateKey, passcode);

      const { publicKey: publicKeyFromBackEnd, msg } =
        await getAuthenticationData(publicKey);

      const decryptedMsg = decryptBackEndMessage({
        msg,
        publicKeyFromBackEnd,
        clientPrivateKey: myPrivateKey,
      });

      const { user } = await authenticate(decryptedMsg, publicKey);

      setCurrentUser(user);
      setPrivateKey(myPrivateKey);
      setStatus(AUTH_STATUS.AUTHENTICATED);
      return { user };
    },
    []
  );

  const trylogout = useCallback(async () => {
    try {
      await logout();
      setCurrentUser(null);
      setPrivateKey(null);
      setStatus(AUTH_STATUS.NON_AUTHENTICATED);
    } catch (error) {
      console.error(error);
      baton.error((error as Error).message);
    }
  }, []);

  const resetOnAuthTokenExpired = useCallback(() => {
    setCurrentUser(null);
    setPrivateKey(null);
    setStatus(AUTH_STATUS.NON_AUTHENTICATED);
    baton.error("Please relogin again");
  }, []);

  const unlockWithPasscode = useCallback(
    ({ passcode }: { passcode: string }) => {
      if (!currentUser) return;
      const { encryptedPrivateKey } = keysStorageService.getKeyPair(
        currentUser.alias
      );
      const myPrivateKey = decodePrivateKey(encryptedPrivateKey, passcode);
      setPrivateKey(myPrivateKey);
      setStatus(AUTH_STATUS.AUTHENTICATED);
    },
    [currentUser]
  );

  const value = useMemo(
    () => ({
      createUser: tryCreateUser,
      authenticate: tryAuthenticate,
      currentUser,
      status,
      logout: trylogout,
      resetOnAuthTokenExpired,
      unlockWithPasscode,
      privateKey,
    }),
    [
      tryCreateUser,
      tryAuthenticate,
      currentUser,
      status,
      trylogout,
      resetOnAuthTokenExpired,
      unlockWithPasscode,
      privateKey,
    ]
  );

  return (
    <AuthenticationContext.Provider value={value}>
      {children}
    </AuthenticationContext.Provider>
  );
}

export function useAuthenticationContext() {
  const context = useContext(AuthenticationContext);
  if (!context) {
    throw new Error(
      "useAuthenticationContext must be used within AuthenticationContextProvider"
    );
  }
  return context;
}
