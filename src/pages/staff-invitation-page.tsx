import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { ErrorNotice } from '@/components/error-notice';
import { FormField } from '@/components/form-fields';
import { FormSkeleton } from '@/components/skeletons';
import { authClient, throwAuthError } from '@/features/session/auth-client';
import { useAcceptInvitation, useInvitation } from '@/features/staff/staff-api';
import { AuthHeading } from '@/layouts/auth-heading';
import { nameSchema, newPasswordSchema, PASSWORD_HINT } from '@/lib/form-schemas';

const schema = z
  .object({ name: nameSchema, password: newPasswordSchema, repeatedPassword: z.string() })
  .refine(({ password, repeatedPassword }) => password === repeatedPassword, {
    path: ['repeatedPassword'],
    message: 'The two passwords are different.',
  });

/** Opened from an invitation. The secret part of the link is behind the # sign. */
export function StaffInvitationPage() {
  const token = useLocation().hash.slice(1);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: invitation, error } = useInvitation(token);
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', password: '', repeatedPassword: '' },
  });

  const accept = useAcceptInvitation(async ({ password }) => {
    const { error: signInError } = await authClient.signIn.email({
      email: invitation?.email ?? '',
      password,
    });
    throwAuthError(signInError);
    // Somebody else may have been signed in on this computer before.
    queryClient.clear();
    await navigate('/admin', { replace: true });
  });

  if (!token || error) {
    return (
      <AuthHeading
        title="This invitation is not valid"
        description={error?.message ?? 'Open the complete link from your invitation.'}
      />
    );
  }
  if (!invitation) return <FormSkeleton label="Checking the invitation" />;

  return (
    <>
      <AuthHeading
        title="Join the staff"
        description={`You are invited as ${invitation.staffTypeLabel}. You will sign in with ${invitation.email}.`}
      />
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) =>
          void handleSubmit(({ name, password }) => accept.mutate({ token, name, password }))(event)
        }
      >
        {accept.error && <ErrorNotice error={accept.error} />}
        <FormField
          label="Full name"
          autoComplete="name"
          error={formState.errors.name?.message}
          {...register('name')}
        />
        <FormField
          label="Password"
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
        <button type="submit" className="btn btn-primary btn-lg" disabled={accept.isPending}>
          {accept.isPending ? 'Creating account…' : 'Create staff account'}
        </button>
      </form>
    </>
  );
}
