import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useCurrentUser } from '@/features/session/use-current-user';
import { formatCount } from '@/lib/format';
import { announce, showMessage } from '@/lib/messages';
import { getQuantity, withQuantity, type Cart, type CartProduct } from './cart';
import { fetchCart, priceGuestCart, sendQuantity, type QuantityChange } from './cart-api';
import { MAX_CART_ITEMS, onOtherTabChange, readGuestCart, setGuestQuantity } from './guest-cart';

/** All carts have this first key. Changes of the cart use it too, so that they can be counted. */
const CART_KEY = ['cart'];

export const getCartKey = (customerId: string | null) => [...CART_KEY, customerId ?? 'guest'];

type CartOwner =
  | { kind: 'loading' | 'staff' | 'guest'; customerId: null }
  | { kind: 'customer'; customerId: string };

/** Staff have no cart, because they do not order. */
export function useCartOwner(): CartOwner {
  const { data: user, isPending } = useCurrentUser();
  if (isPending) return { kind: 'loading', customerId: null };
  // When the login cannot be checked, the visitor can still collect groceries as a guest.
  if (!user) return { kind: 'guest', customerId: null };
  if (user.role === 'admin') return { kind: 'staff', customerId: null };
  return { kind: 'customer', customerId: user.id };
}

function reportMissing(count: number): void {
  showMessage(
    `${formatCount(count, 'product is', 'products are')} no longer sold and left your cart.`,
  );
}

export function useCart() {
  const { kind, customerId } = useCartOwner();
  return useQuery({
    queryKey: getCartKey(customerId),
    queryFn: ({ signal }) =>
      kind === 'customer' ? fetchCart(signal) : priceGuestCart(signal, reportMissing),
    enabled: kind === 'customer' || kind === 'guest',
  });
}

/** Keeps the cart of a guest the same in all open tabs. */
export function useGuestCartSync(): void {
  const queryClient = useQueryClient();
  useEffect(
    () =>
      onOtherTabChange(() => void queryClient.invalidateQueries({ queryKey: getCartKey(null) })),
    [queryClient],
  );
}

interface CartActions {
  /** Puts one more piece into the cart, or takes one out. */
  changeBy: (product: CartProduct, step: 1 | -1) => void;
  remove: (product: CartProduct) => void;
}

/**
 * Changes the cart. The page shows the result at once. Requests run one after another, so quick
 * taps arrive in their order, and the last answer of the server has the final word.
 */
export function useCartActions(): CartActions {
  const queryClient = useQueryClient();
  const { kind, customerId } = useCartOwner();
  const queryKey = getCartKey(customerId);
  const isLastChange = () => queryClient.isMutating({ mutationKey: CART_KEY }) === 1;
  const reload = () => queryClient.invalidateQueries({ queryKey });

  const { mutate } = useMutation({
    mutationKey: CART_KEY,
    scope: { id: 'cart' },
    mutationFn: async (change: QuantityChange & { product: CartProduct }) =>
      kind === 'customer' ? sendQuantity(change) : null,
    onMutate: async ({ product, to }) => {
      if (kind === 'guest') setGuestQuantity(product.productId, to);
      // First, because cancelling brings back the cart from before the request.
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Cart>(queryKey, (cart) => cart && withQuantity(cart, product, to));
    },
    onSuccess: (cart) => {
      if (!isLastChange()) return;
      // The cart of a guest is stored here, and the server only prices it.
      if (!cart) return reload();
      queryClient.setQueryData(queryKey, cart);
    },
    onError: (error) => {
      showMessage(error.message);
      if (isLastChange()) return reload();
    },
  });

  /** Never the number on the screen, because a second quick tap comes before it is drawn. */
  function getCurrentQuantity(productId: string): number {
    if (kind === 'guest') {
      return readGuestCart().find((item) => item.productId === productId)?.quantity ?? 0;
    }
    return getQuantity(queryClient.getQueryData<Cart>(queryKey), productId);
  }

  function change(product: CartProduct, from: number, quantity: number): void {
    const { productId, name, availableStock } = product;
    if (quantity > from && quantity > availableStock) {
      showMessage(
        availableStock === 0 ? `${name} is sold out.` : `Only ${availableStock} of ${name} left.`,
      );
      return;
    }
    if (kind === 'guest' && from === 0 && readGuestCart().length >= MAX_CART_ITEMS) {
      showMessage(`A cart can hold ${MAX_CART_ITEMS} different products.`);
      return;
    }
    mutate({ product, productId, from, to: quantity });
    announce(quantity > 0 ? `${name}: ${quantity} in your cart.` : `${name} left your cart.`);
  }

  return {
    changeBy: (product, step) => {
      const current = getCurrentQuantity(product.productId);
      if (current + step >= 0) change(product, current, current + step);
    },
    remove: (product) => change(product, getCurrentQuantity(product.productId), 0),
  };
}
