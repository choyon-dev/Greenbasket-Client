import { Link, useLocation, useSearchParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { DemoAccounts } from '@/features/auth/demo-accounts';
import { GoogleButton } from '@/features/auth/google-button';
import { LoginForm } from '@/features/auth/login-form';
import { RETURN_PARAM } from '@/features/session/return-path';
import { AuthHeading } from '@/layouts/auth-heading';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const { search } = useLocation();

  return (
    <>
      <AuthHeading
        title="Sign in"
        description={
          searchParams.has(RETURN_PARAM) ? 'Sign in to continue.' : 'Welcome back to the store.'
        }
      />
      <div className="flex flex-col gap-5">
        {searchParams.has('error') && (
          <ErrorNotice
            error={new Error('Google sign-in did not work. Try again, or use your password.')}
          />
        )}
        {/* Not part of the production build. */}
        {import.meta.env.DEV && <DemoAccounts />}
        <LoginForm />
        <Link to="/forgot-password" className="link self-start">
          Forgot password?
        </Link>
        <GoogleButton />
        <p>
          New here?{' '}
          <Link to={{ pathname: '/register', search }} className="link font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </>
  );
}
