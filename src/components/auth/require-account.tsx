"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authCopy } from "@/data/auth";
import { Container } from "@/components/layout/container";
import { useAuthStore } from "@/stores/auth-store";

function subscribeToNothing(): () => void {
  return () => {};
}

function clientIsReady(): boolean {
  return true;
}

function serverIsNotReady(): boolean {
  return false;
}

/** False while the server HTML is hydrating, then true. Keeps the first render stable. */
function useClientReady(): boolean {
  return useSyncExternalStore(subscribeToNothing, clientIsReady, serverIsNotReady);
}

/** Profile and other account pages. Guests and signed-out visitors go to login. */
export function RequireAccount({ children }: { children: ReactNode }) {
  const ready = useClientReady();
  const status = useAuthStore((state) => state.status);
  const hydrate = useAuthStore((state) => state.hydrate);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (status !== "anonymous" && status !== "guest") {
      return;
    }

    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pathname, router]);

  if (!ready || status !== "authenticated") {
    return (
      <main className="py-8 sm:py-12">
        <Container>
          <p role="status" className="text-base text-muted-foreground">
            {!ready || status === "loading" ? authCopy.checkingSession : authCopy.profileSignIn}
          </p>
        </Container>
      </main>
    );
  }

  return children;
}
