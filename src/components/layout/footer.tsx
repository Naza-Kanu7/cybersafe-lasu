import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SiteLogo } from "@/components/layout/site-logo";
import { footerBlurb, footerColumns } from "@/data/navigation";
import { siteName } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card print:hidden">
      <div className="h-0.5 bg-lasu-gold" aria-hidden="true" />
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <SiteLogo />
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">{footerBlurb}</p>
        </div>
        {footerColumns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col">
            <p className="text-sm font-semibold text-foreground">{column.title}</p>
            <ul className="mt-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="-mx-2 inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-medium text-muted-foreground underline-offset-4 outline-none hover:bg-muted hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-col gap-1 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Lagos State University</p>
          <p>© {siteName}</p>
        </Container>
      </div>
    </footer>
  );
}
