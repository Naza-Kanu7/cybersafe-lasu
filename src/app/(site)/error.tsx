"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  errorReference,
  statusActionClass,
  statusSecondaryClass,
  StatusPage,
} from "@/components/layout/status-page";

export default function AppError({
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
    <StatusPage
      title="Something went wrong"
      body="This page could not be loaded. Try again, or go back to the home page."
      detail={errorReference(error) ?? undefined}
    >
      <button type="button" className={statusActionClass} onClick={() => retry()}>
        Try again
      </button>
      <Link href="/" className={statusSecondaryClass}>
        Back to home
      </Link>
    </StatusPage>
  );
}
