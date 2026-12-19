import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { authClient, throwAuthError } from './auth-client';

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut();
      throwAuthError(error);
    },
    onSuccess: async () => {
      await navigate('/login', { replace: true });
      // Nothing of the previous person may stay in memory on a shared computer.
      queryClient.clear();
    },
  });
}
