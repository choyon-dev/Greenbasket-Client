import { LANDING_PATHS } from './landing-path';
import type { CurrentUser } from './use-current-user';

export const RETURN_PARAM = 'returnTo';

export function getLoginPath(currentPath: string): string {
  return `/login?${new URLSearchParams({ [RETURN_PARAM]: currentPath }).toString()}`;
}

/**
 * Where to go after login. Only paths inside this site are accepted. Otherwise a link could send
 * people from our login page to a copy of the shop.
 */
export function getPathAfterLogin(
  returnTo: string | null,
  role: CurrentUser['role'],
  origin = window.location.origin,
): string {
  if (returnTo?.startsWith('/') && URL.canParse(returnTo, origin)) {
    const url = new URL(returnTo, origin);
    if (url.origin === origin) return url.pathname + url.search + url.hash;
  }
  return LANDING_PATHS[role];
}
