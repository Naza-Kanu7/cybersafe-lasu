"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { BookOpen, LayoutDashboard, Library, Menu, Shield, X, type LucideIcon } from "lucide-react";
import { AccountSession, userInitials } from "@/components/auth/account-session";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { SiteLogo } from "@/components/layout/site-logo";
import { authCopy } from "@/data/auth";
import { adminNavLink, authNavLinks, mainNavLinks } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import type { NavLink } from "@/types/navigation";
import type { UserRole } from "@/types/user";

const drawerIcons: Partial<Record<string, LucideIcon>> = {
  "/modules": BookOpen,
  "/dashboard": LayoutDashboard,
  "/resources": Library,
  "/admin": Shield,
};

function isCurrentPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function visibleNavLinks(signedIn: boolean, role: UserRole | undefined): readonly NavLink[] {
  const links = mainNavLinks.filter((link) => !(link.account && signedIn));
  return role === "admin" ? [...links, adminNavLink] : links;
}

export function Navbar() {
  const pathname = usePathname();
  return <NavbarFrame key={pathname} pathname={pathname} />;
}

function NavbarFrame({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const hydrate = useAuthStore((state) => state.hydrate);
  const signedIn = status === "authenticated";
  const links = visibleNavLinks(signedIn, user?.role);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      setScrolled(window.scrollY > 8);
    }

    function onScroll() {
      if (frame !== 0) {
        return;
      }
      frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");

    function closeOnDesktop() {
      if (desktop.matches) {
        setOpen(false);
      }
    }

    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <header
        className={cn(
          "border-b transition-[background-color,border-color,box-shadow] duration-200 motion-reduce:transition-none",
          scrolled
            ? "border-border bg-background/95 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-background/75"
            : "border-transparent bg-background",
        )}
      >
        <div className="h-0.5 bg-lasu-gold" aria-hidden="true" />
        <Container className="flex h-16 items-center justify-between gap-3">
          <SiteLogo className="min-w-0 shrink" />
          <MainLinks links={links} pathname={pathname} variant="bar" onNavigate={closeMenu} />
          <div className="flex shrink-0 items-center gap-2">
            {status === "loading" ? (
              <span aria-hidden="true" className="hidden size-11 rounded-full bg-muted md:inline-flex" />
            ) : null}
            {status === "anonymous" || status === "guest" ? (
              <AuthActions layout="inline" className="hidden md:flex" onNavigate={closeMenu} />
            ) : null}
            {signedIn ? (
              <>
                <p className="sr-only md:hidden">
                  {authCopy.signedInAs} {user?.name}
                </p>
                <span
                  aria-hidden="true"
                  className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground md:hidden"
                >
                  {userInitials(user?.name ?? "")}
                </span>
                <div className="hidden md:block">
                  <AccountSession variant="dropdown" />
                </div>
              </>
            ) : null}
            <Dialog.Trigger
              className="inline-flex size-11 items-center justify-center rounded-xl text-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200 md:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <Menu aria-hidden="true" className="size-5" />
            </Dialog.Trigger>
          </div>
        </Container>
      </header>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-neutral-950/40 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex justify-end">
          <Dialog.Popup className="flex h-dvh w-full max-w-sm flex-col border-l border-border bg-card text-card-foreground shadow-2xl outline-none transition-transform duration-200 ease-out data-[ending-style]:translate-x-full data-[starting-style]:translate-x-full motion-reduce:translate-x-0 motion-reduce:transition-none">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <Dialog.Title className="font-heading text-base font-semibold">Menu</Dialog.Title>
              <Dialog.Close
                aria-label="Close menu"
                className="inline-flex size-11 items-center justify-center rounded-xl outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200"
              >
                <X aria-hidden="true" className="size-5" />
              </Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">Site pages and account actions.</Dialog.Description>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
              <div className="px-3 py-3">
                <MainLinks links={links} pathname={pathname} variant="drawer" onNavigate={closeMenu} />
              </div>
              <div className="mt-auto border-t border-border p-4">
                {signedIn ? (
                  <AccountSession variant="list" onNavigate={closeMenu} />
                ) : status === "loading" ? (
                  <p role="status" className="text-sm text-muted-foreground">
                    {authCopy.checkingSession}
                  </p>
                ) : (
                  <AuthActions layout="stack" onNavigate={closeMenu} />
                )}
              </div>
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function MainLinks({
  links,
  pathname,
  variant,
  onNavigate,
}: {
  links: readonly NavLink[];
  pathname: string;
  variant: "bar" | "drawer";
  onNavigate: () => void;
}) {
  const items = links.map((link) => {
    const active = isCurrentPath(pathname, link.href);
    const Icon = variant === "drawer" ? drawerIcons[link.href] : undefined;
    return (
      <Link
        key={link.href}
        href={link.href}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
        className={cn(
          "rounded-xl text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          variant === "bar" ? "px-3 py-2" : "flex min-h-11 items-center gap-3 px-3",
          active
            ? variant === "bar"
              ? "bg-lasu-blue-50 font-semibold text-primary shadow-[inset_0_-2px_0_0_var(--lasu-gold)] active:bg-lasu-blue-100"
              : "bg-lasu-blue-50 font-semibold text-primary shadow-[inset_3px_0_0_0_var(--lasu-gold)] active:bg-lasu-blue-100"
            : variant === "drawer"
              ? "font-medium text-foreground hover:bg-muted active:bg-neutral-200"
              : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground active:bg-neutral-200",
        )}
      >
        {Icon ? <Icon aria-hidden="true" className="size-4 text-primary" /> : null}
        {link.label}
      </Link>
    );
  });

  if (variant === "bar") {
    return (
      <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
        {items}
      </nav>
    );
  }

  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {items}
    </nav>
  );
}

function AuthActions({
  layout,
  className,
  onNavigate,
}: {
  layout: "inline" | "stack";
  className?: string;
  onNavigate: () => void;
}) {
  const ordered =
    layout === "stack"
      ? [...authNavLinks].sort((a, b) => Number(Boolean(b.prominent)) - Number(Boolean(a.prominent)))
      : authNavLinks;

  return (
    <div className={cn(layout === "stack" ? "flex flex-col gap-2" : "items-center gap-2", className)}>
      {ordered.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onNavigate}
          className={cn(
            buttonVariants({
              variant: link.prominent ? "primary" : "outline",
              size: "lg",
            }),
            "h-11 px-4",
            layout === "stack" && "w-full",
          )}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
