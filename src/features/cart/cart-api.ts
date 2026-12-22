import { z } from 'zod';
import { fetchProduct } from '@/features/catalogue/catalogue-api';
import { apiRequest } from '@/lib/api-client';
import { cartSchema, EMPTY_CART, type Cart } from './cart';
import { readGuestCart, removeFromGuestCart, type GuestItem } from './guest-cart';

export function fetchCart(signal: AbortSignal): Promise<Cart> {
  return apiRequest('/cart', { schema: cartSchema, signal });
}

const previewSchema = z.object({ cart: cartSchema, missingProductIds: z.array(z.string()) });

/** Prices the cart of a guest. Products that left the shop are taken out of it. */
export async function priceGuestCart(
  signal: AbortSignal,
  onMissing: (count: number) => void,
): Promise<Cart> {
  const items = readGuestCart();
  if (items.length === 0) return EMPTY_CART;
  const { cart, missingProductIds } = await apiRequest('/cart/preview', {
    method: 'POST',
    body: { items },
    schema: previewSchema,
    signal,
  });
  if (missingProductIds.length > 0) {
    removeFromGuestCart(missingProductIds);
    onMissing(missingProductIds.length);
  }
  return cart;
}

export interface QuantityChange {
  productId: string;
  from: number;
  to: number;
}

/** Every answer is the complete cart. */
export function sendQuantity({ productId, from, to }: QuantityChange): Promise<Cart> {
  if (from === 0) {
    const body = { productId, quantity: to };
    return apiRequest('/cart/items', { method: 'POST', body, schema: cartSchema });
  }
  if (to === 0) {
    return apiRequest(`/cart/items/${productId}`, { method: 'DELETE', schema: cartSchema });
  }
  return apiRequest(`/cart/items/${productId}`, {
    method: 'PATCH',
    body: { quantity: to },
    schema: cartSchema,
  });
}

const mergeSchema = z.object({ cart: cartSchema, skippedProductIds: z.array(z.string()) });

export type MergeResult = z.infer<typeof mergeSchema>;

/**
 * Puts products in the cart of the customer, such as a guest cart after login or a suggestion of the
 * assistant. A product already there keeps the larger quantity, so repeating it changes nothing.
 */
export function mergeIntoCart(items: GuestItem[]) {
  return apiRequest('/cart/merge', { method: 'POST', body: { items }, schema: mergeSchema });
}

/** Names of products that could not be taken over. One that left the shop has no name any more. */
export async function fetchProductNames(productIds: string[]): Promise<string[]> {
  const results = await Promise.allSettled(productIds.map((id) => fetchProduct(id)));
  return results.flatMap((result) => (result.status === 'fulfilled' ? result.value.name : []));
}
