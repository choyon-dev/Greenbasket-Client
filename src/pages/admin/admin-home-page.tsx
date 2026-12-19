import { Navigate } from 'react-router';
import { useCan } from '@/features/session/permissions';
import { ADMIN_PAGES } from '@/layouts/admin-pages';
import { ForbiddenPage } from '@/pages/forbidden-page';
import { OverviewPage } from './overview-page';

/** The overview, or the first page that the person may use. */
export function AdminHomePage() {
  const can = useCan();
  if (can('dashboard.view')) return <OverviewPage />;

  const firstPage = ADMIN_PAGES.find(({ permission }) => can(permission));
  return firstPage ? <Navigate to={firstPage.to} replace /> : <ForbiddenPage />;
}
