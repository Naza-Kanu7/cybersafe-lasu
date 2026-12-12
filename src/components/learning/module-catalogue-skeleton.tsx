import { Skeleton } from "@/components/layout/skeleton";

type ModuleCatalogueSkeletonProps = {
  count?: number;
};

export function ModuleCatalogueSkeleton({ count = 6 }: ModuleCatalogueSkeletonProps) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <p className="sr-only">Loading modules</p>
      <ul className="grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }, (_, index) => (
          <li key={index}>
            <Skeleton className="h-64 rounded-2xl" />
          </li>
        ))}
      </ul>
    </div>
  );
}
