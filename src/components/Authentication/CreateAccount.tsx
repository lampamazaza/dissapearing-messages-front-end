import type { FormEvent } from "react";
import baton from "@/services/baton";

export function CreateAccount({
  createUser,
  back,
}: {
  createUser: (payload: {
    alias: string;
    passcode: string;
    name: string;
  }) => Promise<unknown>;

  back: () => void;
}) {
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    try {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      await createUser({
        name: formData.get("name") as string,
        alias: formData.get("alias") as string,
        passcode: formData.get("passcode") as string,
      });
    } catch (error) {
      baton.error((error as Error).message || "Failed to create account");
    }
  };

  return (
    <div className="flex flex-col justify-center items-center w-screen	 h-screen p-9">
      <form
        onSubmit={onSubmit}
        className="flex flex-col w-full max-w-[400px] justify-center p-6 bg-white rounded-lg border border-gray-200 shadow-md"
      >
        <span className="text-20 whitespace-nowrap text-center font-bold">
          Create account
        </span>
        <div className="flex flex-col mt-4 gap-8">
          <div>
            <label
              htmlFor="name"
              className="block mb-2 text-xs font-medium text-gray-900 "
            >
              Name (as a nickname)
            </label>
            <input
              id="name"
              type="text"
              name="name"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
              required
            />
          </div>
          <div>
            <label
              htmlFor="alias"
              className="block mb-2 text-xs font-medium text-gray-900 "
            >
              Alias (will be used in links for sharing profile)
            </label>
            <input
              type="text"
              id="alias"
              name="alias"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
              required
            />
          </div>
          <div>
            <label
              htmlFor="passcode"
              className="block mb-2 text-xs font-medium text-gray-900 "
            >
              Passcode (7 digits)
            </label>
            <input
              type="text"
              maxLength={7}
              minLength={7}
              id="passcode"
              name="passcode"
              pattern="[0-9]{7}"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
              required
            />
          </div>
          <button
            type="submit"
            className="mt-2 text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center"
          >
            Create
          </button>
          <button
            type="button"
            onClick={back}
            className="py-2.5 px-5 mr-2 mb-2 text-sm font-medium text-gray-500 focus:outline-none bg-white rounded-lg hover:bg-gray-100 hover:text-gray-900 focus:z-10 focus:ring-4 focus:ring-gray-200"
          >
            Go Back
          </button>
        </div>
      </form>
    </div>
  );
}
