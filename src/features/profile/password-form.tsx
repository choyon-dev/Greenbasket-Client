import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Card } from '@/components/card';
import { FormFooter } from '@/components/form-footer';
import { FormField } from '@/components/form-fields';
import { authClient, throwAuthError } from '@/features/session/auth-client';
import { newPasswordSchema, PASSWORD_HINT } from '@/lib/form-schemas';

const schema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword: newPasswordSchema,
});

export function PasswordForm() {
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });
  const change = useMutation({
    mutationFn: async (values: z.infer<typeof schema>) => {
      const { error } = await authClient.changePassword({ ...values, revokeOtherSessions: true });
      throwAuthError(error);
    },
    onSuccess: () => reset(),
  });

  return (
    <Card title="Password" description="A new password signs out all other devices.">
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => void handleSubmit((values) => change.mutate(values))(event)}
      >
        <FormField
          label="Current password"
          type="password"
          autoComplete="current-password"
          error={formState.errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <FormField
          label="New password"
          type="password"
          autoComplete="new-password"
          hint={PASSWORD_HINT}
          error={formState.errors.newPassword?.message}
          {...register('newPassword')}
        />
        <FormFooter
          submitLabel="Change password"
          pendingLabel="Saving…"
          isPending={change.isPending}
          error={change.error}
          successMessage={change.isSuccess && !formState.isDirty && 'Password changed'}
        />
      </form>
    </Card>
  );
}
