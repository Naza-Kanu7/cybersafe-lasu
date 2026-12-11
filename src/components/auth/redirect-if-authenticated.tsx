"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authCopy } from "@/data/auth";
import { safeNextPath } from "@/lib/auth-redirect";
import { useAuthStore } from "@/stores/auth-store";

/** Signed-in students leave the login and register forms for the page they came from. */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const status = useAuthStore((state) => state.status);
  const hydrate = useAuthStore((state) => state.hydrate);
  const router = useRouter();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(safeNextPath(next));
  }, [status, router]);

  if (status === "loading" || status === "authenticated") {
    return (
      <p role="status" className="text-base text-muted-foreground">
        {authCopy.checkingSession}
      </p>
    );
  }

  return children;
}
