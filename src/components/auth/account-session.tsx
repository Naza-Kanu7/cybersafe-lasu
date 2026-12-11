"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authCopy } from "@/data/auth";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

type AccountSessionProps = {
  mobile?: boolean;
};

export function AccountSession({ mobile = false }: AccountSessionProps) {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const logout = useAuthStore((state) => state.logout);
  const pathname = usePathname();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const profileActive = pathname === "/profile" || pathname.startsWith("/profile/");

  if (status !== "authenticated" || !user) {
    return null;
  }

  async function onLogout() {
    setError(null);
    setPending(true);
    try {
      await logout();
      router.push("/");
    } catch {
      setError(authCopy.logoutFailed);
      setPending(false);
    }
  }

  const itemClass = mobile
    ? "flex min-h-11 w-full items-center rounded-md px-3 text-sm font-medium"
    : "inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap";

  return (
    <div className={mobile ? "mt-2 flex flex-col gap-1 border-t border-white/15 pt-2" : "flex flex-col items-end"}>
      <div className={mobile ? "flex flex-col gap-1" : "flex items-center gap-1"}>
        <Link
          href="/profile"
          aria-current={profileActive ? "page" : undefined}
          className={cn(
            itemClass,
            "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lasu-gold",
            profileActive
              ? "bg-white/15 text-white"
              : "text-white/90 hover:bg-white/10 hover:text-white",
          )}
        >
          {authCopy.profileLink}
        </Link>
        <p
          className={cn(
            "truncate text-sm font-medium text-white",
            mobile
              ? "flex min-h-11 items-center px-3"
              : "hidden min-h-11 max-w-40 items-center px-3 lg:inline-flex",
          )}
          title={user.name}
        >
          {user.name}
        </p>
        <button
          type="button"
          className={cn(
            itemClass,
            "text-white/90 outline-none hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lasu-gold disabled:opacity-60",
          )}
          disabled={pending}
          aria-busy={pending}
          onClick={() => {
            void onLogout();
          }}
        >
          {pending ? authCopy.loggingOut : authCopy.logout}
        </button>
      </div>
      {error ? (
        <p role="alert" className="px-3 py-1 text-sm text-white">
          {error}
        </p>
      ) : null}
    </div>
  );
}
