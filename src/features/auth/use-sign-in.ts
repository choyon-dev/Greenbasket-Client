import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authClient, throwAuthError } from '@/features/session/auth-client';
import { currentUserQuery } from '@/features/session/use-current-user';

export interface Credentials {
  email: string;
  password: string;
}

/** The login page moves on by itself as soon as the current user is known. */
export function useSignIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ email, password }: Credentials) => {
      const { error } = await authClient.signIn.email({ email, password });
      throwAuthError(error);
      await queryClient.fetchQuery({ ...currentUserQuery, staleTime: 0 });
    },
  });
}
