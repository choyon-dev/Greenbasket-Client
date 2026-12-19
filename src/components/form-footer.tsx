import type { ReactNode } from 'react';
import { ErrorNotice } from './error-notice';

interface FormFooterProps {
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  error: Error | null;
  /** Confirms the last save. Hidden as soon as something changes again. */
  successMessage?: string | false;
  children?: ReactNode;
}

/** The end of a form: what went wrong, what was saved, and the button. */
export function FormFooter({
  submitLabel,
  pendingLabel,
  isPending,
  error,
  successMessage,
  children,
}: FormFooterProps) {
  return (
    <div className="flex flex-col gap-4">
      {error && <ErrorNotice error={error} />}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          {isPending ? pendingLabel : submitLabel}
        </button>
        {children}
        <p role="status" className="font-medium text-success">
          {successMessage}
        </p>
      </div>
    </div>
  );
}
