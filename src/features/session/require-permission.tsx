import { Outlet } from 'react-router';
import { ForbiddenPage } from '@/pages/forbidden-page';
import { useCan, type Permission } from './permissions';

/** For pages inside the dashboard. The person is signed in as staff already. */
export function RequirePermission({ permission }: { permission: Permission }) {
  const can = useCan();
  return can(permission) ? <Outlet /> : <ForbiddenPage isStaff />;
}
