import { useState } from "react";
import { AuthenticatePanel } from "./AuthenticatePanel";
import { EnterPasscode } from "./EnterPasscode";
import { CreateAccount } from "./CreateAccount";
import { Welcome } from "./Welcome";

enum AUTH_STEPS {
  INITIAL,
  CREATE_ACCOUNT,
  AUTHENTICATE,
  ENTER_PASS,
}

type Credentials = { alias: string; passcode: string };

export function Authentication(props: {
  needToUnlockOnly: boolean;
  createUser: (payload: Credentials & { name: string }) => Promise<unknown>;
  authenticate: (payload: Credentials) => Promise<unknown>;
  unlockWithPasscode: (payload: { passcode: string }) => void;
}) {
  const [step, setStep] = useState(
    props.needToUnlockOnly ? AUTH_STEPS.ENTER_PASS : AUTH_STEPS.INITIAL
  );

  const onCreateUser = async (
    newUserData: Credentials & { name: string }
  ) => {
    await props.createUser(newUserData);
    await props.authenticate(newUserData);
  };

  const toAuth = () => setStep(AUTH_STEPS.AUTHENTICATE);
  const toCreateAccount = () => setStep(AUTH_STEPS.CREATE_ACCOUNT);
  const toWelcome = () => setStep(AUTH_STEPS.INITIAL);

  return (
    <div className="bg-main">
      {step === AUTH_STEPS.INITIAL && (
        <Welcome toAuth={toAuth} toCreateAccount={toCreateAccount} />
      )}
      {step === AUTH_STEPS.CREATE_ACCOUNT && (
        <CreateAccount createUser={onCreateUser} back={toWelcome} />
      )}
      {step === AUTH_STEPS.AUTHENTICATE && (
        <AuthenticatePanel back={toWelcome} authenticate={props.authenticate} />
      )}
      {step === AUTH_STEPS.ENTER_PASS && (
        <EnterPasscode
          back={toWelcome}
          unlockWithPasscode={props.unlockWithPasscode}
        />
      )}
    </div>
  );
}
