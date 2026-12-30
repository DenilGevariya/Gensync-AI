import { Skeleton } from "@/components/ui/skeleton";

export default function RoadmapDetailLoading() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 h-[calc(100vh-8rem)]">
      <div className="p-6 space-y-4 md:col-span-1 border-r">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-7 w-32 rounded-full" />
      </div>
      <div className="md:col-span-2 p-6">
        <Skeleton className="h-full w-full rounded-xl min-h-[400px]" />
      </div>
    </div>
  );
}
