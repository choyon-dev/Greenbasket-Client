import { StatusMessage } from '@/components/status-message';

/** Stands in for dashboard pages that are not built yet. Remove it with the last of them. */
export function UpcomingPage() {
  return (
    <StatusMessage
      title="This page is not built yet"
      description="It follows after the design sample is approved."
    />
  );
}
