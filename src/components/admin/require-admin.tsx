"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { adminCopy } from "@/data/admin";
import { Container } from "@/components/layout/container";
import { PageLoading } from "@/components/layout/page-loading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

/**
 * The admin area is only for role "admin".
 * Guests and signed-out visitors go to login. Students see a short explanation.
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const hydrate = useAuthStore((state) => state.hydrate);
  const router = useRouter();
  const pathname = usePathname();
  const allowed = status === "authenticated" && user?.role === "admin";

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (status !== "anonymous" && status !== "guest") {
      return;
    }

    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [status, pathname, router]);

  if (status === "authenticated" && user && user.role !== "admin") {
    return (
      <main className="py-8 sm:py-12">
        <Container className="max-w-xl">
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div>
              <h1 className="font-heading text-3xl font-semibold tracking-tight">{adminCopy.deniedTitle}</h1>
              <div className="mt-3 h-1 w-10 rounded-full bg-lasu-gold" aria-hidden="true" />
            </div>
            <p className="text-base leading-7 text-muted-foreground">{adminCopy.deniedBody}</p>
            <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }), "h-11 w-fit px-5")}>
              {adminCopy.deniedHome}
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  if (!allowed) {
    return <PageLoading label={adminCopy.checking} />;
  }

  return children;
}
