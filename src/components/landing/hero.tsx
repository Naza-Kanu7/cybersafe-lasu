import Link from "next/link";
import { ContinueAsGuestLink } from "@/components/auth/continue-as-guest";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { heroContent } from "@/data/landing";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="border-b border-border bg-card">
      <Container className="py-12 sm:py-16 md:py-20">
        <p className="text-sm font-semibold tracking-wide text-primary">
          {heroContent.kicker}
        </p>
        <h1 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          {heroContent.title}
        </h1>
        <div
          className="mt-4 h-1 w-16 rounded-full bg-lasu-gold"
          aria-hidden="true"
        />
        <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
          {heroContent.pitch}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href={heroContent.primaryAction.href}
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 w-full px-5 text-base sm:w-auto",
            )}
          >
            {heroContent.primaryAction.label}
          </Link>
          <ContinueAsGuestLink
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 w-full bg-card px-5 text-base sm:w-auto",
            )}
          >
            {heroContent.secondaryAction.label}
          </ContinueAsGuestLink>
        </div>
      </Container>
    </section>
  );
}
