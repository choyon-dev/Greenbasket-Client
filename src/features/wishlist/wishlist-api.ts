import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { productSchema } from '@/features/catalogue/catalogue-api';
import { useCartOwner } from '@/features/cart/use-cart';
import { apiCommand, apiRequest } from '@/lib/api-client';
import { showMessage } from '@/lib/messages';

const IDS_KEY = ['wishlist', 'ids'];
const LIST_KEY = ['wishlist', 'products'];

/** The saved products of a customer. Guests and staff have none. */
export function useWishlistIds() {
  const { kind } = useCartOwner();
  return useQuery({
    queryKey: IDS_KEY,
    queryFn: ({ signal }) => apiRequest('/wishlist/ids', { schema: z.array(z.string()), signal }),
    enabled: kind === 'customer',
    staleTime: 5 * 60_000,
  });
}

export function useWishlist() {
  return useQuery({
    queryKey: LIST_KEY,
    queryFn: ({ signal }) => apiRequest('/wishlist', { schema: z.array(productSchema), signal }),
  });
}

/** The heart answers at once, and goes back when the server refuses. */
export function useToggleWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, isSaved }: { productId: string; isSaved: boolean }) =>
      apiCommand(`/wishlist/${productId}`, { method: isSaved ? 'PUT' : 'DELETE' }),
    onMutate: async ({ productId, isSaved }) => {
      await queryClient.cancelQueries({ queryKey: IDS_KEY });
      const before = queryClient.getQueryData<string[]>(IDS_KEY);
      queryClient.setQueryData<string[]>(IDS_KEY, (ids = []) =>
        isSaved
          ? [productId, ...ids.filter((id) => id !== productId)]
          : ids.filter((id) => id !== productId),
      );
      return { before };
    },
    onError: (error, _variables, context) => {
      queryClient.setQueryData(IDS_KEY, context?.before);
      showMessage(error.message);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });
}
