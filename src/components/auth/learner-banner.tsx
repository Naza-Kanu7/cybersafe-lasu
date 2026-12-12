"use client";

import Link from "next/link";
import { authCopy } from "@/data/auth";
import { useAuthStore } from "@/stores/auth-store";

const linkClass =
  "font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function LearnerBanner() {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);

  if (status === "authenticated" && user) {
    return (
      <p className="text-sm leading-6 text-muted-foreground">
        {authCopy.signedInAs}{" "}
        <Link href="/profile" className={linkClass}>
          {user.name}
        </Link>
      </p>
    );
  }

  if (status === "guest") {
    return (
      <p className="max-w-2xl rounded-2xl border border-dashed border-border-strong bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
        {authCopy.guestBanner}{" "}
        <Link href="/register" className={linkClass}>
          {authCopy.registerLink}
        </Link>
      </p>
    );
  }

  return null;
}
