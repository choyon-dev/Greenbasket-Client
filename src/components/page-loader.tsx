/** Shown while the application decides what a visitor may see. */
export function PageLoader() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <span className="loading loading-lg loading-spinner text-primary" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
