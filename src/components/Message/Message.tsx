import parseLinks from "@/utils/parseLinks";

export function Message(props: {
  text: string;
  name: string;
  date: string;
  isMine: boolean;
}) {
  return (
    <div className="relative m-[5px] px-[7px] max-w-sm rounded-lg border bg-white border-gray-200">
      <p
        className={`text-14 font-bold ${
          props.isMine ? "text-red-600" : "text-blue-600"
        }`}
      >
        {props.name}
      </p>
      <pre
        className="font-sans text-16 mb-12 text-gray-700 break-words whitespace-pre-wrap overflow-x-auto"
        dangerouslySetInnerHTML={{
          __html: parseLinks(
            props.text,
            "text-blue-700 underline hover:text-t-secondary cursor-pointer"
          ),
        }}
      />
      <p className="absolute right-4 bottom-2 text-10 text-gray-700">
        {new Date(props.date).toLocaleString("en-Us", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })}
      </p>
    </div>
  );
}
