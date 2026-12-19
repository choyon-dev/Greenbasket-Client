import { Navigate, Outlet, useLocation } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { PageLoader } from '@/components/page-loader';
import { ApiError } from '@/lib/api-client';
import { ForbiddenPage } from '@/pages/forbidden-page';
import { InactiveAccountPage } from '@/pages/inactive-account-page';
import { getLoginPath } from './return-path';
import { useCurrentUser, type CurrentUser } from './use-current-user';

/**
 * Decides what to show for a protected page. This is only for convenience: the server checks every
 * request again.
 */
export function RequireRole({ role }: { role: CurrentUser['role'] }) {
  const { data: user, isPending, error, refetch } = useCurrentUser();
  const location = useLocation();

  if (isPending) return <PageLoader />;
  if (error instanceof ApiError && error.code === 'ACCOUNT_INACTIVE')
    return <InactiveAccountPage />;
  if (user === undefined) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24">
        <ErrorNotice
          error={error ?? new Error('We could not check your login.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }
  if (user === null) {
    return <Navigate to={getLoginPath(location.pathname + location.search)} replace />;
  }
  if (user.role !== role) return <ForbiddenPage />;
  return <Outlet />;
}
