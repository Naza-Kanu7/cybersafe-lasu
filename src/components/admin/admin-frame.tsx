"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import {
  BookOpen,
  CircleHelp,
  FileText,
  LayoutDashboard,
  Menu,
  MessagesSquare,
  Shield,
  X,
  type LucideIcon,
} from "lucide-react";
import { adminCopy, adminSectionLinks } from "@/data/admin";
import { useSiteChromeHeight } from "@/hooks/use-site-chrome-height";
import { cn } from "@/lib/utils";

const sectionIcons: Record<(typeof adminSectionLinks)[number]["href"], LucideIcon> = {
  "/admin": LayoutDashboard,
  "/admin/modules": BookOpen,
  "/admin/lessons": FileText,
  "/admin/scenarios": MessagesSquare,
  "/admin/questions": CircleHelp,
};

function isCurrent(pathname: string, href: string, exact: boolean) {
  if (exact) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function currentSection(pathname: string) {
  return adminSectionLinks.find((link) => isCurrent(pathname, link.href, link.exact)) ?? adminSectionLinks[0];
}

function SidebarBrand({ showClose }: { showClose?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-sidebar-border px-4 py-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
          <Shield aria-hidden="true" className="size-5" />
        </span>
        <div>
          {showClose ? (
            <Dialog.Title className="font-heading text-base leading-tight font-semibold">
              {adminCopy.title}
            </Dialog.Title>
          ) : (
            <p className="font-heading text-base leading-tight font-semibold">{adminCopy.title}</p>
          )}
          <p className="text-xs text-muted-foreground">CyberSafe LASU</p>
        </div>
      </div>
      {showClose ? (
        <Dialog.Close
          aria-label={adminCopy.closeMenu}
          className="inline-flex size-11 items-center justify-center rounded-xl outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200"
        >
          <X aria-hidden="true" className="size-5" />
        </Dialog.Close>
      ) : null}
    </div>
  );
}

function AdminNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate: (href: string, exact: boolean) => void;
}) {
  return (
    <nav aria-label={adminCopy.title} className="flex flex-col gap-1 px-3 py-3">
      {adminSectionLinks.map((link) => {
        const active = isCurrent(pathname, link.href, link.exact);
        const Icon = sectionIcons[link.href];
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            onClick={() => onNavigate(link.href, link.exact)}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active
                ? "bg-lasu-blue-50 font-semibold text-primary shadow-[inset_3px_0_0_0_var(--lasu-gold)] active:bg-lasu-blue-100"
                : "font-medium text-foreground hover:bg-neutral-100 active:bg-neutral-200",
            )}
          >
            <Icon aria-hidden="true" className={cn("size-4", active ? "text-primary" : "text-muted-foreground")} />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <AdminShell key={pathname} pathname={pathname}>
      {children}
    </AdminShell>
  );
}

function AdminShell({ pathname, children }: { pathname: string; children: ReactNode }) {
  const chrome = useSiteChromeHeight();
  const [open, setOpen] = useState(false);
  const section = currentSection(pathname);

  function closeIfCurrent(href: string, exact: boolean) {
    if (isCurrent(pathname, href, exact)) {
      setOpen(false);
    }
  }

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");

    function closeOnDesktop() {
      if (desktop.matches) {
        setOpen(false);
      }
    }

    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div className="flex items-start bg-background">
        <aside
          className="sticky z-20 hidden w-64 shrink-0 flex-col overflow-y-auto border-sidebar-border bg-sidebar lg:flex"
          style={{ top: chrome, height: `calc(100dvh - ${chrome}px)` }}
        >
          <SidebarBrand />
          <AdminNav pathname={pathname} onNavigate={closeIfCurrent} />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col lg:border-l lg:border-sidebar-border">
          <header
            className="sticky z-30 border-b border-border bg-card/95 backdrop-blur-md supports-[backdrop-filter]:bg-card/80"
            style={{ top: chrome }}
          >
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
              <Dialog.Trigger
                className="inline-flex size-11 items-center justify-center rounded-xl text-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200 lg:hidden"
                aria-label={adminCopy.openMenu}
              >
                <Menu aria-hidden="true" className="size-5" />
              </Dialog.Trigger>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-primary">{adminCopy.title}</p>
                <h1 className="truncate font-heading text-lg font-semibold sm:text-xl">{section.label}</h1>
              </div>
            </div>
          </header>
          <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
              {section.intro}
            </p>
            {children}
          </main>
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-neutral-950/40 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none lg:hidden" />
        <Dialog.Viewport className="fixed inset-0 z-50 flex justify-start lg:hidden">
          <Dialog.Popup className="flex h-dvh w-[min(18.5rem,88vw)] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl outline-none transition-transform duration-200 ease-out data-[ending-style]:-translate-x-full data-[starting-style]:-translate-x-full motion-reduce:translate-x-0 motion-reduce:transition-none">
            <SidebarBrand showClose />
            <Dialog.Description className="sr-only">{adminCopy.menuDescription}</Dialog.Description>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <AdminNav pathname={pathname} onNavigate={closeIfCurrent} />
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
