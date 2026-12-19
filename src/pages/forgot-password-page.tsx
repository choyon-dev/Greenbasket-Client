import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { ErrorNotice } from '@/components/error-notice';
import { FormField } from '@/components/form-fields';
import { authClient, throwAuthError } from '@/features/session/auth-client';
import { AuthHeading } from '@/layouts/auth-heading';
import { emailSchema } from '@/lib/form-schemas';

const schema = z.object({ email: emailSchema });

export function ForgotPasswordPage() {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });
  const request = useMutation({
    mutationFn: async ({ email }: z.infer<typeof schema>) => {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: '/reset-password',
      });
      throwAuthError(error);
    },
  });

  if (request.isSuccess) {
    return (
      <div role="status">
        {/* The same text for every email, so that nobody learns who has an account. */}
        <AuthHeading
          title="Check your email"
          description={`If ${request.variables.email} has an account, a link to set a new password is on its way. It works for one hour.`}
        />
        <Link to="/login" className="btn btn-primary">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <AuthHeading
        title="Forgot your password?"
        description="Enter your email, and we send you a link to set a new one."
      />
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => void handleSubmit((values) => request.mutate(values))(event)}
      >
        {request.error && <ErrorNotice error={request.error} />}
        <FormField
          label="Email"
          type="email"
          autoComplete="email"
          error={formState.errors.email?.message}
          {...register('email')}
        />
        <button type="submit" className="btn btn-primary btn-lg" disabled={request.isPending}>
          {request.isPending ? 'Sending…' : 'Send link'}
        </button>
        <Link to="/login" className="link self-start">
          Back to sign in
        </Link>
      </form>
    </>
  );
}
