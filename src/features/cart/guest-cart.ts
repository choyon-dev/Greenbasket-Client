import { z } from 'zod';

const STORAGE_KEY = 'greenbasket.cart';

/** The server accepts this many different products. */
export const MAX_CART_ITEMS = 50;

const guestItemSchema = z.object({
  productId: z.string().regex(/^[\da-f]{24}$/),
  quantity: z.int().min(1).max(1000),
});

export type GuestItem = z.infer<typeof guestItemSchema>;

/** IDs and quantities only. Prices could be changed by the visitor and would become old. */
const guestCartSchema = z.array(guestItemSchema).max(MAX_CART_ITEMS);

/** A damaged copy counts as an empty cart. So does a browser that stores nothing. */
export function readGuestCart(): GuestItem[] {
  try {
    const parsed = guestCartSchema.safeParse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'));
    if (!parsed.success) return [];
    return [...new Map(parsed.data.map((item) => [item.productId, item])).values()];
  } catch {
    return [];
  }
}

function write(items: GuestItem[]): void {
  if (items.length === 0) localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function setGuestQuantity(productId: string, quantity: number): void {
  const items = readGuestCart();
  const isNew = !items.some((item) => item.productId === productId);
  const changed = isNew
    ? [...items, { productId, quantity }]
    : items.map((item) => (item.productId === productId ? { productId, quantity } : item));
  write(changed.filter((item) => item.quantity > 0));
}

export function removeFromGuestCart(productIds: string[]): void {
  write(readGuestCart().filter(({ productId }) => !productIds.includes(productId)));
}

/** Calls the listener when another tab of this browser changes the cart. */
export function onOtherTabChange(listener: () => void): () => void {
  const handle = ({ key }: StorageEvent) => {
    // The key is null when everything is cleared.
    if (key === STORAGE_KEY || key === null) listener();
  };
  window.addEventListener('storage', handle);
  return () => window.removeEventListener('storage', handle);
}
