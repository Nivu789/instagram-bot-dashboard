import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function MediaCardSkeleton() {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />

      <div className="space-y-4 p-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />

        <div className="flex gap-4">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
        </div>

        <Skeleton className="h-3 w-28" />

        <Skeleton className="h-9 w-full" />
      </div>
    </Card>
  );
}