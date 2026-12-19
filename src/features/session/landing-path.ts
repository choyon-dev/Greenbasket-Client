import type { CurrentUser } from './use-current-user';

/** The first page after login, when the person did not ask for another one. */
export const LANDING_PATHS: Record<CurrentUser['role'], string> = {
  admin: '/admin',
  customer: '/account',
};
