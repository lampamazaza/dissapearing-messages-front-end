export function Welcome({
  toAuth,
  toCreateAccount,
}: {
  toAuth: () => void;
  toCreateAccount: () => void;
}) {
  return (
    <div className="flex flex-col justify-center items-center w-screen	 h-screen p-9">
      <div className="flex flex-col w-full max-w-[400px] justify-center p-6 bg-white rounded-lg border border-gray-200 shadow-md">
        <div className="text-center select-none">
          <img src="/logo.svg" width={100} height={100} className="inline-block" />
        </div>
        <span className="text-20 whitespace-nowrap text-center font-bold">
          Welcome, kind Sir!
        </span>
        <div className="flex flex-col mt-8 gap-8">
          <button
            onClick={toCreateAccount}
            className="mt-8 text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center"
          >
            Create account
          </button>
          <button
            type="button"
            onClick={toAuth}
            className="py-2.5 px-5 mr-2 mb-2 text-sm font-medium text-gray-500 focus:outline-none bg-white rounded-lg hover:bg-gray-100 hover:text-gray-900 focus:z-10 focus:ring-4 focus:ring-gray-200"
          >
            Authenticate
          </button>
        </div>
      </div>
    </div>
  );
}
