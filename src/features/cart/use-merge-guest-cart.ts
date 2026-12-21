import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { formatCount } from '@/lib/format';
import { showMessage } from '@/lib/messages';
import { fetchProductNames, mergeGuestCart } from './cart-api';
import { readGuestCart, removeFromGuestCart } from './guest-cart';
import { getCartKey, useCartOwner } from './use-cart';

const MAX_RETRIES = 2;

/** Pages that need the merged cart, such as checkout, wait while this runs. */
export const MERGE_KEY = ['cart', 'merge'];

async function reportSkipped(productIds: string[]): Promise<void> {
  const names = await fetchProductNames(productIds);
  const unnamed = productIds.length - names.length;
  const list = [...names, ...(unnamed > 0 ? [formatCount(unnamed, 'other product')] : [])];
  showMessage(`Sold out, so it is not in your cart: ${list.join(', ')}.`);
}

/**
 * Moves the cart of the browser into the account after a login, also when the person comes back from
 * Google. The browser forgets its copy only after the server has confirmed.
 */
export function useMergeGuestCart(): void {
  const queryClient = useQueryClient();
  const { customerId } = useCartOwner();

  const { mutate } = useMutation({
    mutationKey: MERGE_KEY,
    mutationFn: async (owner: string) => ({
      ...(await mergeGuestCart(readGuestCart())),
      cartKey: getCartKey(owner),
    }),
    retry: MAX_RETRIES,
    onSuccess: async ({ cart, cartKey, skippedProductIds }) => {
      removeFromGuestCart(readGuestCart().map(({ productId }) => productId));
      await queryClient.cancelQueries({ queryKey: cartKey });
      queryClient.setQueryData(cartKey, cart);
      queryClient.removeQueries({ queryKey: getCartKey(null) });
      if (skippedProductIds.length > 0) await reportSkipped(skippedProductIds);
    },
  });

  useEffect(() => {
    if (customerId && readGuestCart().length > 0) mutate(customerId);
  }, [customerId, mutate]);
}
