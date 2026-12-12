"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { ChevronDown, LayoutDashboard, LogOut, UserRound, type LucideIcon } from "lucide-react";
import { authCopy } from "@/data/auth";
import { accountMenuLinks } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

type AccountSessionProps = {
  variant: "dropdown" | "list";
  onNavigate?: () => void;
};

const accountIcons: Record<string, LucideIcon> = {
  "/profile": UserRound,
  "/dashboard": LayoutDashboard,
};

export function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter((part) => part.length > 0);
  const first = parts[0];
  const last = parts.length > 1 ? parts[parts.length - 1] : undefined;
  if (!first) {
    return "?";
  }
  const letters = last ? `${first[0] ?? ""}${last[0] ?? ""}` : first.slice(0, 2);
  return letters.toUpperCase();
}

export function AccountSession({ variant, onNavigate }: AccountSessionProps) {
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const logout = useAuthStore((state) => state.logout);
  const pathname = usePathname();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (status !== "authenticated" || !user) {
    return null;
  }

  async function onLogout() {
    setError(null);
    setPending(true);
    try {
      await logout();
      onNavigate?.();
      router.push("/");
    } catch {
      setError(authCopy.logoutFailed);
      setPending(false);
    }
  }

  const initials = userInitials(user.name);

  if (variant === "list") {
    return (
      <div className="flex flex-col gap-1">
        <AccountIdentity name={user.name} email={user.email} initials={initials} />
        {accountMenuLinks.map((link) => (
          <AccountLink
            key={link.href}
            href={link.href}
            label={link.label}
            active={isCurrentPath(pathname, link.href)}
            layout="list"
            onNavigate={onNavigate}
          />
        ))}
        <LogoutControl pending={pending} layout="list" onLogout={() => void onLogout()} />
        {error ? (
          <p role="alert" className="px-3 py-1 text-sm text-danger">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card py-1 pr-2 pl-1 text-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[popup-open]:bg-muted"
        aria-label={`${authCopy.signedInAs} ${user.name}. Account menu`}
      >
        <Initials initials={initials} />
        <span className="hidden max-w-36 truncate text-sm font-medium lg:inline">{user.name}</span>
        <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-50 outline-none">
          <Menu.Popup className="w-64 origin-top-right rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg outline-none transition duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 motion-reduce:transition-none">
            <div className="px-2.5 py-2">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            </div>
            <Menu.Separator className="my-1 h-px bg-border" />
            {accountMenuLinks.map((link) => (
              <AccountLink
                key={link.href}
                href={link.href}
                label={link.label}
                active={isCurrentPath(pathname, link.href)}
                layout="menu"
              />
            ))}
            <Menu.Separator className="my-1 h-px bg-border" />
            <LogoutControl pending={pending} layout="menu" onLogout={() => void onLogout()} />
            {error ? (
              <p role="alert" className="px-2.5 py-1.5 text-sm text-danger">
                {error}
              </p>
            ) : null}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function isCurrentPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Initials({ initials }: { initials: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
    >
      {initials}
    </span>
  );
}

function AccountIdentity({
  name,
  email,
  initials,
}: {
  name: string;
  email: string;
  initials: string;
}) {
  return (
    <div className="mb-1 flex items-center gap-3 px-3 py-2">
      <Initials initials={initials} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="truncate text-sm text-muted-foreground">{email}</p>
      </div>
    </div>
  );
}

function AccountLink({
  href,
  label,
  active,
  layout,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  layout: "menu" | "list";
  onNavigate?: () => void;
}) {
  const Icon = accountIcons[href];
  const className = cn(
    "flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    layout === "menu" ? "px-2.5 data-[highlighted]:bg-muted" : "px-3 hover:bg-muted",
    active ? "bg-lasu-blue-50 font-semibold text-primary" : "text-foreground",
  );

  if (layout === "menu") {
    return (
      <Menu.LinkItem
        closeOnClick
        aria-current={active ? "page" : undefined}
        className={className}
        render={<Link href={href} />}
      >
        {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
        {label}
      </Menu.LinkItem>
    );
  }

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={className}
      onClick={onNavigate}
    >
      {Icon ? <Icon aria-hidden="true" className="size-4" /> : null}
      {label}
    </Link>
  );
}

function LogoutControl({
  pending,
  layout,
  onLogout,
}: {
  pending: boolean;
  layout: "menu" | "list";
  onLogout: () => void;
}) {
  const className = cn(
    "flex min-h-11 w-full items-center gap-2 rounded-lg text-sm font-medium text-danger outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60",
    layout === "menu"
      ? "px-2.5 data-[disabled]:opacity-60 data-[highlighted]:bg-danger-50"
      : "px-3 hover:bg-danger-50",
  );
  const label = pending ? authCopy.loggingOut : authCopy.logout;

  if (layout === "menu") {
    return (
      <Menu.Item
        className={className}
        disabled={pending}
        closeOnClick={false}
        onClick={onLogout}
      >
        <LogOut aria-hidden="true" className="size-4" />
        {label}
      </Menu.Item>
    );
  }

  return (
    <button type="button" className={className} disabled={pending} aria-busy={pending} onClick={onLogout}>
      <LogOut aria-hidden="true" className="size-4" />
      {label}
    </button>
  );
}
