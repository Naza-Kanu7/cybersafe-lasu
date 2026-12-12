import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/layout/skeleton";

type PageLoadingProps = {
  label: string;
};

/** Designed stand-in for a page that is still loading. */
export function PageLoading({ label }: PageLoadingProps) {
  return (
    <main className="py-8 sm:py-12">
      <Container>
        <div role="status" aria-live="polite" aria-busy="true" className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">{label}</p>
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 w-72 max-w-full" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
        </div>
      </Container>
    </main>
  );
}

/** Compact stand-in for a form or panel that is still loading. */
export function InlineLoading({ label }: PageLoadingProps) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-11 w-40 max-w-full rounded-xl" />
    </div>
  );
}
