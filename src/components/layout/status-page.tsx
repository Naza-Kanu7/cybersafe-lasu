import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

export const statusActionClass = cn(
  buttonVariants({ size: "lg" }),
  "h-11 w-full px-5 sm:w-auto",
);

export const statusSecondaryClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-11 w-full bg-card px-5 sm:w-auto",
);

type StatusPageProps = {
  title: string;
  body: string;
  detail?: string;
  children?: ReactNode;
};

/** Shared layout for the 404 page and the error boundaries. */
export function StatusPage({ title, body, detail, children }: StatusPageProps) {
  return (
    <main className="py-16">
      <Container className="max-w-xl">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{body}</p>
        {detail ? <p className="mt-3 text-sm text-muted-foreground">{detail}</p> : null}
        {children ? <div className="mt-6 flex flex-col gap-3 sm:flex-row">{children}</div> : null}
      </Container>
    </main>
  );
}

export function errorReference(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("digest" in error)) {
    return null;
  }

  const digest = error.digest;
  return typeof digest === "string" && digest.length > 0 ? `Reference ${digest}` : null;
}
