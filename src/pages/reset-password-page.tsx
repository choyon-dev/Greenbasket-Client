import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { ErrorNotice } from '@/components/error-notice';
import { FormField } from '@/components/form-fields';
import { authClient, throwAuthError } from '@/features/session/auth-client';
import { AuthHeading } from '@/layouts/auth-heading';
import { newPasswordSchema, PASSWORD_HINT } from '@/lib/form-schemas';

const schema = z
  .object({ password: newPasswordSchema, repeatedPassword: z.string() })
  .refine(({ password, repeatedPassword }) => password === repeatedPassword, {
    path: ['repeatedPassword'],
    message: 'The two passwords are different.',
  });

/** Opened from the email. The link contains a token that works once. */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: '', repeatedPassword: '' },
  });
  const reset = useMutation({
    mutationFn: async ({ password }: z.infer<typeof schema>) => {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token: token ?? undefined,
      });
      throwAuthError(error);
    },
  });

  if (!token) {
    return (
      <>
        <AuthHeading
          title="This link is no longer valid"
          description="Links to set a password work once and for one hour. Ask for a new one."
        />
        <Link to="/forgot-password" className="btn btn-primary self-start">
          Get a new link
        </Link>
      </>
    );
  }
  if (reset.isSuccess) {
    return (
      <div role="status">
        <AuthHeading
          title="Password changed"
          description="Sign in with your new password. All other devices were signed out."
        />
        <Link to="/login" className="btn btn-primary">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <>
      <AuthHeading title="Set a new password" description="Choose one that you use only here." />
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => void handleSubmit((values) => reset.mutate(values))(event)}
      >
        {reset.error && <ErrorNotice error={reset.error} />}
        <FormField
          label="New password"
          type="password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          error={formState.errors.password?.message}
          {...register('password')}
        />
        <FormField
          label="Repeat password"
          type="password"
          autoComplete="new-password"
          error={formState.errors.repeatedPassword?.message}
          {...register('repeatedPassword')}
        />
        <button type="submit" className="btn btn-primary btn-lg" disabled={reset.isPending}>
          {reset.isPending ? 'Saving…' : 'Save password'}
        </button>
      </form>
    </>
  );
}
