import { Navigate, useSearchParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { GoogleButton } from '@/features/auth/google-button';
import { LoginForm } from '@/features/auth/login-form';
import { getPathAfterLogin, RETURN_PARAM } from '@/features/session/return-path';
import { useCurrentUser } from '@/features/session/use-current-user';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const { data: user } = useCurrentUser();
  const returnTo = searchParams.get(RETURN_PARAM);

  if (user) return <Navigate to={getPathAfterLogin(returnTo, user.role)} replace />;

  return (
    <>
      <title>Sign in | GreenBasket</title>
      <h1 className="text-3xl font-semibold">Sign in</h1>
      <p className="mt-2 mb-8 text-base-content/75">
        {returnTo ? 'Sign in to continue.' : 'Welcome back to GreenBasket.'}
      </p>
      <div className="flex flex-col gap-5">
        {searchParams.has('error') && (
          <ErrorNotice
            error={new Error('Google sign-in did not work. Try again, or use your password.')}
          />
        )}
        <LoginForm />
        <GoogleButton />
      </div>
    </>
  );
}
