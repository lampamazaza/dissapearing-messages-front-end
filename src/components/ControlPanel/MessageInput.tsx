import { useEffect, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";

export function MessageInput(props: {
  onSubmit: () => void;
  id: string;
  name: string;
  value: string;
  setValue: (value: string) => void;
  maxLength: number;
  required: boolean;
}) {
  const [rows, setRows] = useState(1);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const minRows = 1;
    const maxRows = 10;
    const textareaLineHeight = 24;
    const target = event.target;

    const previousRows = target.rows;
    target.rows = minRows; // reset number of rows in textarea

    const currentRows = ~~(target.scrollHeight / textareaLineHeight);

    if (currentRows === previousRows) {
      target.rows = currentRows;
    }

    if (currentRows >= maxRows) {
      target.rows = maxRows;
      target.scrollTop = target.scrollHeight;
    }

    setRows(currentRows < maxRows ? Math.max(currentRows, minRows) : maxRows);
    props.setValue(target.value);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      setRows(1);
      props.onSubmit();
    }
  };

  useEffect(() => {
    if (props.value === "") {
      setRows(1);
    }
  }, [props.value]);

  return (
    <textarea
      id={props.id}
      name={props.name}
      rows={rows}
      value={props.value}
      maxLength={props.maxLength}
      onChange={handleChange}
      required={props.required}
      onKeyDown={onKeyDown}
      className="block resize-none mx-4 p-2.5 w-full text-sm text-gray-900 bg-white rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
      placeholder="Your message..."
    ></textarea>
  );
}
