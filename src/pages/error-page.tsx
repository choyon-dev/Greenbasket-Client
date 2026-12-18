import { StatusMessage } from '@/components/status-message';
import { PublicLayout } from '@/layouts/public-layout';

/** Shown when a page fails to render. */
export function ErrorPage() {
  return (
    <PublicLayout>
      <StatusMessage
        title="Something went wrong"
        description="This page could not be shown. Reloading usually fixes it."
        action={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload the page
          </button>
        }
      />
    </PublicLayout>
  );
}
