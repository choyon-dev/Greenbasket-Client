import { useEffect, useState } from 'react';
import { useApiHealth } from './use-api-health';

const SLOW_AFTER_MS = 3_000;

/** Explains a slow first load, because a free-tier server sleeps when idle. */
export function ApiStatusBanner() {
  const { isPending, isError, isFetching, refetch } = useApiHealth();
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  const isWaking = isPending && isSlow;

  return (
    <div role="status">
      {isWaking && (
        <p className="bg-secondary px-4 py-2 text-center text-sm text-secondary-content">
          The store is waking up. The first visit can take up to a minute.
        </p>
      )}
      {isError && (
        <div className="flex flex-wrap items-center justify-center gap-3 bg-error px-4 py-2 text-sm text-error-content">
          <p>We could not reach the store.</p>
          <button
            type="button"
            className="btn btn-sm"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            {isFetching ? 'Trying again…' : 'Try again'}
          </button>
        </div>
      )}
    </div>
  );
}
