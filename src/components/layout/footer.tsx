import Link from "next/link";
import { footerLinks } from "@/data/navigation";
import { Container } from "@/components/layout/container";

export function Footer() {
  return (
    <footer className="mt-auto border-t-4 border-lasu-gold bg-lasu-blue-deep text-white">
      <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">CyberSafe LASU</p>
          <p className="mt-1 text-sm text-white/85">Lagos State University</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-white underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lasu-gold"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </footer>
  );
}
