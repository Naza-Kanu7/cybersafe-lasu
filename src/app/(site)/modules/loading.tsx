import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/layout/skeleton";
import { ModuleCatalogueSkeleton } from "@/components/learning/module-catalogue-skeleton";

export default function Loading() {
  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-8">
        <Skeleton className="h-5 w-24" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>
        <ModuleCatalogueSkeleton />
      </Container>
    </main>
  );
}
