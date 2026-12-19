import { CircleAlert } from 'lucide-react';

interface ErrorNoticeProps {
  error: Error;
  onRetry?: () => void;
}

/** Shown in place of content that could not be loaded, or above a form that failed. */
export function ErrorNotice({ error, onRetry }: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-field bg-tint-peach px-4 py-3"
    >
      <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-error" />
      <p className="min-w-0 flex-1">{error.message}</p>
      {onRetry && (
        <button type="button" className="btn btn-sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
