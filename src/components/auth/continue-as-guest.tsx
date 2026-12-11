"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authCopy } from "@/data/auth";
import { safeGuestNextPath } from "@/lib/auth-redirect";
import { useAuthStore } from "@/stores/auth-store";

type ContinueAsGuestLinkProps = {
  className?: string;
  children?: ReactNode;
  /** When the login page was opened from a protected route, return there. */
  respectNext?: boolean;
};

export function ContinueAsGuestLink({
  className,
  children,
  respectNext = false,
}: ContinueAsGuestLinkProps) {
  const router = useRouter();
  const continueAsGuest = useAuthStore((state) => state.continueAsGuest);

  return (
    <Link
      href="/modules"
      className={className}
      onClick={(event) => {
        continueAsGuest();
        if (!respectNext) {
          return;
        }

        const next = new URLSearchParams(window.location.search).get("next");
        if (!next) {
          return;
        }

        event.preventDefault();
        router.push(safeGuestNextPath(next));
      }}
    >
      {children ?? authCopy.continueAsGuest}
    </Link>
  );
}
