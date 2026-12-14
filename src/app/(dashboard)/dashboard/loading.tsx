export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-5 sm:space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="h-7 w-40 rounded-lg bg-secondary" />
          <div className="h-4 w-64 max-w-full rounded-md bg-secondary/70" />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:flex">
          <div className="h-10 w-full rounded-xl bg-secondary sm:w-28" />
          <div className="h-10 w-full rounded-xl bg-secondary sm:w-32" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-xl border border-border bg-card p-4"
          >
            <div className="h-3 w-20 rounded bg-secondary" />
            <div className="mt-4 h-7 w-10 rounded bg-secondary/80" />
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="h-5 w-44 rounded bg-secondary" />
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between border-t border-border pt-3.5"
          >
            <div className="space-y-1.5">
              <div className="h-4 w-36 rounded bg-secondary" />
              <div className="h-3 w-24 rounded bg-secondary/70" />
            </div>
            <div className="h-8 w-24 rounded-lg bg-secondary" />
          </div>
        ))}
      </div>
    </div>
  );
}

