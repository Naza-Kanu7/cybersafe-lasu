"use client";

import { useEffect } from "react";
import { errorReference, statusActionClass, statusSecondaryClass, StatusPage } from "@/components/layout/status-page";
import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className="h-full">
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground antialiased">
        <title>Something went wrong | CyberSafe LASU</title>
        <StatusPage
          title="Something went wrong"
          body="CyberSafe LASU could not be loaded. Try again, or return to the home page."
          detail={errorReference(error) ?? undefined}
        >
          <button type="button" className={statusActionClass} onClick={() => retry()}>
            Try again
          </button>
          <a href="/" className={statusSecondaryClass}>
            Back to home
          </a>
        </StatusPage>
      </body>
    </html>
  );
}
