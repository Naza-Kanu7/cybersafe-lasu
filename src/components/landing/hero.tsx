import Link from "next/link";
import { ContinueAsGuestLink } from "@/components/auth/continue-as-guest";
import { AppPreview } from "@/components/landing/app-preview";
import { Reveal } from "@/components/landing/reveal";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { heroContent } from "@/data/landing";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-lasu-blue-50 via-background to-lasu-gold-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 size-72 rounded-full bg-lasu-blue-100/80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 size-64 rounded-full bg-lasu-gold-100/80 blur-3xl"
      />
      <Container className="relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-12 lg:py-24">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-lasu-gold-200 bg-card/80 px-3 py-1 text-sm font-semibold text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-lasu-gold" />
            {heroContent.kicker}
          </p>
          <h1 className="mt-4 max-w-xl text-display-sm font-semibold text-balance sm:text-display lg:text-display-lg">
            {heroContent.title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground sm:text-body-lg">
            {heroContent.pitch}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={heroContent.primaryAction.href}
              className={cn(buttonVariants({ size: "lg" }), "h-11 w-full px-5 text-base sm:w-auto")}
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
        </Reveal>
        <Reveal delay={0.08}>
          <AppPreview />
        </Reveal>
      </Container>
    </section>
  );
}
