export function UserPanel({ name }: { name: string }) {
  return (
    <div className="flex items-center p-8 bg-white border-b h-50 border-gray-200">
      <div className="d:hidden mr-20">
        <a href="#">🔙</a>
      </div>
      <div className="max-w-[80%] truncate">{name}</div>
    </div>
  );
}
