"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminCopy, adminSectionLinks } from "@/data/admin";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

function isCurrent(pathname: string, href: string, exact: boolean) {
  if (exact) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-8">
        <nav aria-label={adminCopy.title}>
          <ul className="flex flex-wrap gap-2">
            {adminSectionLinks.map((link) => {
              const active = isCurrent(pathname, link.href, link.exact);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-card text-foreground ring-1 ring-border hover:bg-muted",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {children}
      </Container>
    </main>
  );
}
