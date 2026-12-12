"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authCopy } from "@/data/auth";
import { PageLoading } from "@/components/layout/page-loading";
import { useAuthStore } from "@/stores/auth-store";

/**
 * Consent, assessments, and the dashboard need a chosen session.
 * A signed-in student or an explicit guest may continue. Anyone else goes to login.
 */
export function RequireLearner({ children }: { children: ReactNode }) {
  const status = useAuthStore((state) => state.status);
  const hydrate = useAuthStore((state) => state.hydrate);
  const router = useRouter();
  const pathname = usePathname();
  const allowed = status === "authenticated" || status === "guest";

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (status !== "anonymous") {
      return;
    }

    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pathname, router]);

  if (!allowed) {
    return <PageLoading label={authCopy.checkingSession} />;
  }

  return children;
}
