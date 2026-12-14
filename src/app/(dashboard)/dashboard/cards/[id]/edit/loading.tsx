export default function StudioEditorLoading() {
  return (
    <div className="flex h-[calc(100vh-4rem)] animate-pulse flex-col overflow-hidden bg-background">
      <div className="flex h-12 items-center justify-between border-b border-border bg-card px-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-secondary" />
          <div className="h-8 w-36 rounded-lg bg-secondary" />
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-8 w-16 rounded-lg bg-secondary" />
          <div className="h-8 w-16 rounded-lg bg-secondary" />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-6">
        <div className="aspect-[89/51] w-full max-w-[420px] rounded-xl border border-border bg-card shadow-sm" />
      </div>
    </div>
  );
}

