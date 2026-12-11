"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AccountSession } from "@/components/auth/account-session";
import { adminNavLink, mainNavLinks } from "@/data/navigation";
import { cn } from "@/lib/utils";
import { Container } from "@/components/layout/container";
import { SiteLogo } from "@/components/layout/site-logo";
import { useAuthStore } from "@/stores/auth-store";

function isCurrentPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const pathname = usePathname();
  return <NavbarFrame key={pathname} pathname={pathname} />;
}

function NavbarFrame({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const hydrate = useAuthStore((state) => state.hydrate);
  const accountLinks =
    status === "authenticated"
      ? mainNavLinks.filter((link) => link.href !== "/login" && link.href !== "/register")
      : mainNavLinks;
  const links = user?.role === "admin" ? [...accountLinks, adminNavLink] : accountLinks;

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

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

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="bg-lasu-blue text-white">
      <div className="h-1 bg-lasu-gold" aria-hidden="true" />
      <Container className="flex h-16 items-center justify-between gap-3">
        <SiteLogo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active = isCurrentPath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lasu-gold",
                  active
                    ? "bg-white/15 text-white"
                    : "text-white/90 hover:bg-white/10 hover:text-white",
                  link.prominent && "border border-lasu-gold",
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <AccountSession />
        </nav>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-md outline-none hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lasu-gold md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((current) => !current)}
        >
          {open ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </Container>
      <nav
        id={menuId}
        aria-label="Main"
        hidden={!open}
        className="max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain border-t border-white/15 px-4 py-3 md:hidden"
      >
          <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1">
            {links.map((link) => {
              const active = isCurrentPath(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-md px-3 text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lasu-gold",
                      active
                        ? "bg-white/15 text-white"
                        : "text-white/90 hover:bg-white/10 hover:text-white",
                      link.prominent && "border border-lasu-gold",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <AccountSession mobile />
        </nav>
    </header>
  );
}
