import type { ReactNode } from "react";

export const Menu = ({ children }: { children: ReactNode }) => {
  return <div className="bg-white border-r border-gray-200 relative">{children}</div>;
};
