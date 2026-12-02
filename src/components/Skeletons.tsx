export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-[#F5F5F7] ${className}`} aria-hidden="true" />;
}

export function HomeSkeletonScreen() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <SkeletonBlock className="mx-auto h-4 w-24 rounded-full" />
        <SkeletonBlock className="mx-auto h-12 w-80 max-w-full" />
        <SkeletonBlock className="mx-auto h-5 w-96 max-w-full" />
        <div className="flex justify-center gap-3 pt-4">
          <SkeletonBlock className="h-11 w-40 rounded-full" />
          <SkeletonBlock className="h-11 w-40 rounded-full" />
        </div>
      </div>
      <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="space-y-2.5">
            <SkeletonBlock className="aspect-[4/3] w-full" />
            <SkeletonBlock className="mx-auto h-3.5 w-28" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CatalogGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="max-w-2xl space-y-3">
        <SkeletonBlock className="h-3.5 w-28" />
        <SkeletonBlock className="h-11 w-64" />
        <SkeletonBlock className="h-5 w-full max-w-xl" />
      </div>
      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="space-y-3">
            <SkeletonBlock className="aspect-[4/3] w-full" />
            <SkeletonBlock className="h-5 w-2/3" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <SkeletonBlock className="h-4 w-36" />
      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SkeletonBlock className="aspect-[4/3] w-full" />
        </div>
        <div className="space-y-4 lg:col-span-5">
          <SkeletonBlock className="h-4 w-28" />
          <SkeletonBlock className="h-10 w-3/4" />
          <SkeletonBlock className="h-24 w-full" />
          <SkeletonBlock className="h-36 w-full" />
        </div>
      </div>
    </div>
  );
}

export function PanelPageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="space-y-3">
        <SkeletonBlock className="h-3.5 w-24" />
        <SkeletonBlock className="h-10 w-56" />
      </div>
      <div className="mt-8 space-y-4">
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-48 w-full" />
        <SkeletonBlock className="h-48 w-full" />
      </div>
    </div>
  );
}
