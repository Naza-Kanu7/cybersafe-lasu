"use client";

import { useEffect } from "react";
import { errorReference } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";
import { authButtonClass } from "@/components/auth/auth-links";

export default function AuthError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const detail = errorReference(error);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div>
        <h1 className="text-heading-lg font-semibold">Something went wrong</h1>
        <div className="mt-3 h-1 w-10 rounded-full bg-lasu-gold" aria-hidden="true" />
      </div>
      <p className="text-sm leading-6 text-muted-foreground">
        This page could not be loaded. Try again.
      </p>
      {detail ? <p className="text-sm leading-6 text-muted-foreground">{detail}</p> : null}
      <Button type="button" className={authButtonClass} onClick={() => retry()}>
        Try again
      </Button>
    </div>
  );
}
