import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorNotice } from '@/components/error-notice';
import { FormField } from '@/components/form-fields';
import { authClient, throwAuthError } from '@/features/session/auth-client';
import { currentUserQuery } from '@/features/session/use-current-user';
import { emailSchema, nameSchema, newPasswordSchema, PASSWORD_HINT } from '@/lib/form-schemas';

const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: newPasswordSchema,
    repeatedPassword: z.string(),
  })
  .refine(({ password, repeatedPassword }) => password === repeatedPassword, {
    path: ['repeatedPassword'],
    message: 'The two passwords are different.',
  });

type RegisterValues = z.infer<typeof registerSchema>;

/** New accounts are always customers. The page moves on when the new user is known. */
export function RegisterForm() {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', repeatedPassword: '' },
  });
  const { errors } = formState;

  const signUp = useMutation({
    mutationFn: async ({ name, email, password }: RegisterValues) => {
      const { error } = await authClient.signUp.email({ name, email, password });
      throwAuthError(error);
      await queryClient.fetchQuery({ ...currentUserQuery, staleTime: 0 });
    },
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => void handleSubmit((values) => signUp.mutate(values))(event)}
    >
      {signUp.error && <ErrorNotice error={signUp.error} />}
      <FormField
        label="Full name"
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <FormField
        label="Password"
        type="password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        error={errors.password?.message}
        {...register('password')}
      />
      <FormField
        label="Repeat password"
        type="password"
        autoComplete="new-password"
        error={errors.repeatedPassword?.message}
        {...register('repeatedPassword')}
      />
      <button type="submit" className="btn btn-primary btn-lg" disabled={signUp.isPending}>
        {signUp.isPending ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  );
}
