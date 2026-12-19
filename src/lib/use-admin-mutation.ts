import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query';
import { STORE_QUERY_KEY } from '@/features/store/use-store';

/**
 * A change made by the administrator. Afterwards all dashboard data is loaded again, also after a
 * failure, because somebody else may have changed the record in the meantime.
 */
export function useAdminMutation<Data, Variables>(
  options: UseMutationOptions<Data, Error, Variables> & {
    mutationFn: (variables: Variables) => Promise<Data>;
  },
) {
  const queryClient = useQueryClient();
  return useMutation({
    ...options,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin'] }),
        queryClient.invalidateQueries({ queryKey: STORE_QUERY_KEY }),
      ]),
  });
}
