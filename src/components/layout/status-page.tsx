import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";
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
    <main className="py-8 sm:py-12">
      <Container className="max-w-xl">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-lasu-blue-50 text-primary">
            <CircleAlert className="size-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
            <div className="mt-3 h-1 w-12 rounded-full bg-lasu-gold" aria-hidden="true" />
          </div>
          <p className="text-base leading-7 text-muted-foreground">{body}</p>
          {detail ? <p className="text-sm leading-6 text-muted-foreground">{detail}</p> : null}
          {children ? <div className="flex flex-col gap-3 sm:flex-row">{children}</div> : null}
        </div>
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
