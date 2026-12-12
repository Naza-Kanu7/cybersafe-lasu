import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/layout/skeleton";

export default function Loading() {
  return (
    <main className="py-8 sm:py-12">
      <Container className="flex flex-col gap-8">
        <Skeleton className="h-5 w-28" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-64 max-w-full" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>
        <DashboardSkeleton />
      </Container>
    </main>
  );
}
