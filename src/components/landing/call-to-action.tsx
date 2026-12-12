import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/landing/reveal";
import { buttonVariants } from "@/components/ui/button";
import { closingCta } from "@/data/landing";
import { cn } from "@/lib/utils";

export function CallToAction() {
  return (
    <section aria-labelledby="start-heading" className="py-12 sm:py-16">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-lasu-blue px-6 py-10 text-primary-foreground shadow-lg sm:px-10 sm:py-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-8 size-40 rounded-full bg-lasu-gold/30 blur-2xl"
            />
            <div className="relative max-w-2xl">
              <h2 id="start-heading" className="text-heading-lg font-semibold text-balance sm:text-display-sm">
                {closingCta.title}
              </h2>
              <p className="mt-3 text-base leading-7 text-primary-foreground/90">{closingCta.body}</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={closingCta.primaryAction.href}
                  className={cn(
                    buttonVariants({ variant: "gold", size: "lg" }),
                    "h-11 w-full px-5 text-base focus-visible:outline-primary-foreground! sm:w-auto",
                  )}
                >
                  {closingCta.primaryAction.label}
                </Link>
                <Link
                  href={closingCta.secondaryAction.href}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 w-full border-primary-foreground/50 bg-transparent px-5 text-base text-primary-foreground hover:bg-primary-foreground/10 focus-visible:outline-primary-foreground! active:bg-primary-foreground/20 sm:w-auto",
                  )}
                >
                  {closingCta.secondaryAction.label}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
