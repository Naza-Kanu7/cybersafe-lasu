"use client";

import Link from "next/link";
import { authCopy } from "@/data/auth";
import { useAuthStore } from "@/stores/auth-store";

export function LearnerBanner() {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);

  if (status === "authenticated" && user) {
    return (
      <p className="rounded-xl border border-border bg-card px-4 py-3 text-base">
        {authCopy.signedInAs}{" "}
        <Link
          href="/profile"
          className="font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {user.name}
        </Link>
        .
      </p>
    );
  }

  if (status === "guest") {
    return (
      <p className="rounded-xl border border-border bg-card px-4 py-3 text-base leading-7">
        {authCopy.guestBanner}{" "}
        <Link
          href="/register"
          className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {authCopy.registerLink}
        </Link>
      </p>
    );
  }

  return null;
}
