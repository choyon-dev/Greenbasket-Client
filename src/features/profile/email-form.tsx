import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Card } from '@/components/card';
import { FormFooter } from '@/components/form-footer';
import { FormField } from '@/components/form-fields';
import { authClient, throwAuthError } from '@/features/session/auth-client';
import { emailSchema } from '@/lib/form-schemas';

const schema = z.object({ newEmail: emailSchema });

/** The email changes only after the link in the new mailbox was opened. */
export function EmailForm({ currentEmail }: { currentEmail: string }) {
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { newEmail: '' },
  });
  const change = useMutation({
    mutationFn: async ({ newEmail }: z.infer<typeof schema>) => {
      const { error } = await authClient.changeEmail({
        newEmail,
        callbackURL: window.location.pathname,
      });
      throwAuthError(error);
    },
    onSuccess: () => reset(),
  });

  return (
    <Card title="Email" description={`You sign in with ${currentEmail}.`}>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => void handleSubmit((values) => change.mutate(values))(event)}
      >
        <FormField
          label="New email"
          type="email"
          autoComplete="email"
          hint="We send a link to the new address. The change counts after you open it."
          error={formState.errors.newEmail?.message}
          {...register('newEmail')}
        />
        <FormFooter
          submitLabel="Change email"
          pendingLabel="Sending…"
          isPending={change.isPending}
          error={change.error}
          successMessage={
            change.isSuccess && !formState.isDirty && 'Open the link in your new mailbox'
          }
        />
      </form>
    </Card>
  );
}
