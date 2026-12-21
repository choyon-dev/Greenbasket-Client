import { z } from 'zod';
import type { Product } from '@/features/catalogue/catalogue-api';

const cartItemSchema = z.object({
  productId: z.string(),
  name: z.string(),
  slug: z.string(),
  imageUrl: z.string().nullable(),
  cutoutUrl: z.string().nullable(),
  unit: z.string(),
  regularPrice: z.number(),
  unitPrice: z.number(),
  quantity: z.number(),
  lineTotal: z.number(),
  availableStock: z.number(),
  issue: z.enum(['unavailable', 'insufficient_stock']).nullable(),
});

/** The same for guests and customers. Prices and totals always come from the server. */
export const cartSchema = z.object({
  items: z.array(cartItemSchema),
  itemCount: z.number(),
  itemsSubtotal: z.number(),
  productSavings: z.number(),
  /**
   * Both follow the rule of the store, so only the server knows them. They are null while a change
   * waits for its answer.
   */
  deliveryCharge: z.number().nullable(),
  /** Before a coupon, which is chosen at checkout. */
  estimatedTotal: z.number().nullable(),
  canCheckout: z.boolean(),
});

export type Cart = z.infer<typeof cartSchema>;
export type CartItem = z.infer<typeof cartItemSchema>;

/** What the cart needs to know about a product. */
export type CartProduct = Omit<CartItem, 'quantity' | 'lineTotal' | 'issue'>;

export const EMPTY_CART: Cart = {
  items: [],
  itemCount: 0,
  itemsSubtotal: 0,
  productSavings: 0,
  deliveryCharge: 0,
  estimatedTotal: 0,
  canCheckout: false,
};

export function toCartProduct(product: Product): CartProduct {
  return {
    productId: product.id,
    name: product.name,
    slug: product.slug,
    imageUrl: product.images[0]?.url ?? null,
    cutoutUrl: product.cutoutUrl,
    unit: product.unit,
    regularPrice: product.regularPrice,
    unitPrice: product.sellingPrice,
    availableStock: product.stock,
  };
}

export function getQuantity(cart: Cart | undefined, productId: string): number {
  return cart?.items.find((item) => item.productId === productId)?.quantity ?? 0;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/**
 * The cart as it will probably look after a change, made from prices that the server sent before. It
 * is shown until the answer of the server replaces it, so that a tap has an effect at once.
 */
export function withQuantity(cart: Cart, product: CartProduct, quantity: number): Cart {
  const { productId, unitPrice, availableStock } = product;
  const changed: CartItem = {
    ...product,
    quantity,
    lineTotal: unitPrice * quantity,
    issue: quantity > availableStock ? 'insufficient_stock' : null,
  };
  const isNew = getQuantity(cart, productId) === 0;
  const items = isNew
    ? [...cart.items, changed]
    : cart.items.map((item) => (item.productId === productId ? changed : item));
  const remaining = items.filter((item) => item.quantity > 0);
  const payable = remaining.filter(({ issue }) => issue !== 'unavailable');

  return {
    items: remaining,
    itemCount: sum(remaining.map((item) => item.quantity)),
    itemsSubtotal: sum(payable.map(({ lineTotal }) => lineTotal)),
    productSavings: sum(payable.map((item) => item.regularPrice * item.quantity - item.lineTotal)),
    deliveryCharge: null,
    estimatedTotal: null,
    canCheckout: remaining.length > 0 && remaining.every(({ issue }) => issue === null),
  };
}
