import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query';

/**
 * A change made by the administrator. Afterwards all data is loaded again, also after a failure,
 * because somebody else may have changed the record in the meantime.
 */
export function useAdminMutation<Data, Variables>(
  options: UseMutationOptions<Data, Error, Variables> & {
    mutationFn: (variables: Variables) => Promise<Data>;
  },
) {
  const queryClient = useQueryClient();
  return useMutation({
    ...options,
    // A change in the dashboard can reach any page of the shop: categories, products, texts and
    // settings. Lists on the screen load again; the others when they are next opened.
    onSettled: () => queryClient.invalidateQueries(),
  });
}
