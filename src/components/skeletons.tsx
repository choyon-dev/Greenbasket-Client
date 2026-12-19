export function ListSkeleton({ label, rows = 5 }: { label: string; rows?: number }) {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="h-14 skeleton" />
      ))}
    </div>
  );
}

export function FormSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">{label}</span>
      <div className="h-12 skeleton" />
      <div className="h-12 skeleton" />
      <div className="h-32 skeleton" />
    </div>
  );
}
