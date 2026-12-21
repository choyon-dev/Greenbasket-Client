import { Link } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { StatusMessage } from '@/components/status-message';
import { ApiError } from '@/lib/api-client';

/** A page or post that is gone, or could not be loaded. */
export function ContentProblem({
  error,
  onRetry,
  backTo,
}: {
  error: Error;
  onRetry: () => void;
  backTo: { label: string; to: string };
}) {
  if (error instanceof ApiError && error.status === 404) {
    return (
      <StatusMessage
        title="Page not found"
        description="It may have been taken down, or the link may be old."
        action={
          <Link to={backTo.to} className="btn btn-primary">
            {backTo.label}
          </Link>
        }
      />
    );
  }
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-24">
      <ErrorNotice error={error} onRetry={onRetry} />
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div role="status" className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-10">
      <span className="sr-only">Loading</span>
      <div className="h-16 w-3/4 skeleton" />
      <div className="h-4 skeleton" />
      <div className="h-4 skeleton" />
      <div className="h-4 w-2/3 skeleton" />
    </div>
  );
}
