import { CircleAlert } from "lucide-react";

export function AuthAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex gap-2.5 rounded-xl border border-danger-200 bg-danger-50 px-3.5 py-3 text-sm leading-6 text-danger"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
