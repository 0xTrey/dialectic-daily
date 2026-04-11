export function LoadingShell() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={`skeleton-${index}`}
          className="card-panel animate-pulse rounded-[32px] p-6"
        >
          <div className="h-3 w-32 rounded-full bg-black/8" />
          <div className="mt-4 h-10 w-3/4 rounded-2xl bg-black/8" />
          <div className="mt-4 space-y-3">
            <div className="h-4 rounded-full bg-black/8" />
            <div className="h-4 rounded-full bg-black/8" />
            <div className="h-4 w-2/3 rounded-full bg-black/8" />
          </div>
        </div>
      ))}
    </div>
  );
}
