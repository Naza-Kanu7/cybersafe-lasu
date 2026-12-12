import type { Ref } from "react";
import { Skeleton } from "@/components/layout/skeleton";

export function AdminNotice({
  message,
  noticeRef,
}: {
  message: string;
  noticeRef: Ref<HTMLParagraphElement>;
}) {
  return (
    <p
      ref={noticeRef}
      tabIndex={-1}
      role="status"
      className="rounded-xl border border-success-200 bg-success-50 px-4 py-3 text-sm font-medium text-success-800 outline-none"
    >
      {message}
    </p>
  );
}

export function AdminAlert({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-xl border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger">
      {message}
    </p>
  );
}

export function AdminLoading({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <Skeleton className="h-11 w-48 rounded-xl" />
      <Skeleton className="h-56 w-full rounded-2xl" />
    </div>
  );
}
