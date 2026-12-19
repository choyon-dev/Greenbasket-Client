import { Navigate, Outlet, useSearchParams } from 'react-router';
import { getPathAfterLogin, RETURN_PARAM } from './return-path';
import { useCurrentUser } from './use-current-user';

/** Login and registration. Signed-in people move on, also in the moment in which they sign in. */
export function SignedOutOnly() {
  const [searchParams] = useSearchParams();
  const { data: user } = useCurrentUser();

  if (user) {
    return <Navigate to={getPathAfterLogin(searchParams.get(RETURN_PARAM), user.role)} replace />;
  }
  return <Outlet />;
}
