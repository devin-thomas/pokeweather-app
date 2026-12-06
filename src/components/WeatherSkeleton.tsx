import { Skeleton } from '@/src/components/ui/skeleton';

interface WeatherSkeletonProps {
  readonly cityName: string;
}

export function WeatherSkeleton({ cityName }: WeatherSkeletonProps) {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-live="polite"
      aria-label={`Loading weather and Pokédex matches for ${cityName}`}
    >
      {/* City header skeleton */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-4 w-36" />
      </div>

      {/* Hero triad skeletons */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="space-y-3 flex-1">
              <Skeleton className="h-14 w-36" />
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-36 w-36 sm:h-44 sm:w-44 rounded-xl shrink-0" />
          </div>
        </div>

        <div className="lg:col-span-3 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="space-y-2.5 flex-1">
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3.5 w-20" />
            </div>
            <Skeleton className="h-24 w-24 rounded-xl shrink-0" />
          </div>
        </div>

        <div className="lg:col-span-3 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="space-y-2.5 flex-1">
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3.5 w-20" />
            </div>
            <Skeleton className="h-24 w-24 rounded-xl shrink-0" />
          </div>
        </div>
      </div>

      {/* Hourly skeleton */}
      <div className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3.5 w-20" />
        </div>
        <div className="flex gap-2 overflow-hidden px-4 py-4">
          {Array.from({ length: 10 }).map((_, index) => (
            <div key={index} className="flex w-[4.75rem] shrink-0 flex-col items-center gap-2">
              <Skeleton className="h-3.5 w-10" />
              <Skeleton className="h-4 w-4 rounded-full" />
              <Skeleton className="h-9 w-9 rounded-lg" />
              <Skeleton className="h-4 w-9" />
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
      </div>

      {/* 7-day + Dial skeletons */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3.5 w-32" />
          </div>
          <div className="divide-y divide-border px-5">
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between gap-4 py-3">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-6" />
                <Skeleton className="h-2 flex-1 rounded-full" />
                <Skeleton className="h-7 w-16" />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-6 w-24" />
          </div>
          <div className="flex flex-col items-center gap-4 p-5">
            <Skeleton className="h-48 w-48 rounded-full" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
