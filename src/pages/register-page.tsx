import { Link, useLocation } from 'react-router';
import { GoogleButton } from '@/features/auth/google-button';
import { RegisterForm } from '@/features/auth/register-form';
import { AuthHeading } from '@/layouts/auth-heading';

export function RegisterPage() {
  const { search } = useLocation();
  return (
    <>
      <AuthHeading
        title="Create an account"
        description="You need one to place orders and follow them."
      />
      <div className="flex flex-col gap-5">
        <RegisterForm />
        <GoogleButton />
        <p>
          Already have an account?{' '}
          <Link to={{ pathname: '/login', search }} className="link font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </>
  );
}
