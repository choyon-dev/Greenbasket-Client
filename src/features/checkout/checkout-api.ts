import { useMutation, useMutationState, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { readGuestCart } from '@/features/cart/guest-cart';
import { MERGE_KEY } from '@/features/cart/use-merge-guest-cart';
import { customerOrderDetailsSchema } from '@/features/orders/order-schemas';
import { currentUserQuery, currentUserSchema } from '@/features/session/use-current-user';
import { apiRequest } from '@/lib/api-client';

const quoteSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      unit: z.string(),
      regularPrice: z.number(),
      unitPrice: z.number(),
      quantity: z.number(),
      lineTotal: z.number(),
    }),
  ),
  itemsSubtotal: z.number(),
  productSavings: z.number(),
  /** What the coupon takes off. */
  discount: z.number(),
  deliveryCharge: z.number(),
  grandTotal: z.number(),
  couponCode: z.string().nullable(),
  /** Whether the payment provider takes this total. */
  canPayOnline: z.boolean(),
});

export type Quote = z.infer<typeof quoteSchema>;

export const QUOTE_KEY = ['checkout', 'quote'];

/** The server prices the cart of the customer, with the coupon if there is one. */
export function useQuote(couponCode: string | null, { enabled }: { enabled: boolean }) {
  return useQuery({
    enabled,
    queryKey: [...QUOTE_KEY, couponCode],
    queryFn: ({ signal }) =>
      apiRequest('/orders/quote', {
        method: 'POST',
        body: { couponCode },
        schema: quoteSchema,
        signal,
      }),
    // A refused coupon or an empty cart does not get better by asking again.
    retry: false,
  });
}

/** Checks a coupon before it is used for the summary. */
export function useCheckCoupon() {
  return useMutation({
    mutationFn: (couponCode: string) =>
      apiRequest('/orders/quote', { method: 'POST', body: { couponCode }, schema: quoteSchema }),
  });
}

export interface PlaceOrderInput {
  delivery: {
    name: string;
    phone: string;
    addressLine: string;
    area: string;
    city: string;
    note: string | null;
  };
  paymentMethod: 'cod' | 'stripe';
  couponCode: string | null;
  /** The total the customer saw. The server refuses the order when the real one differs. */
  expectedTotal: number;
}

/**
 * Places the order. One key for the whole visit to checkout: a second tap or a repeat after a lost
 * answer gives the same order, never a second one.
 */
export function usePlaceOrder() {
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PlaceOrderInput) =>
      apiRequest('/orders', {
        method: 'POST',
        body: input,
        headers: { 'Idempotency-Key': idempotencyKey },
        schema: customerOrderDetailsSchema,
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['cart'] }),
        queryClient.invalidateQueries({ queryKey: ['account'] }),
      ]),
  });
}

/** Keeps the phone and address for the next order. */
export function useSaveDeliveryDetails() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (details: {
      phone: string;
      address: { addressLine: string; area: string; city: string };
    }) => apiRequest('/me', { method: 'PATCH', body: details, schema: currentUserSchema }),
    onSuccess: (user) => queryClient.setQueryData(currentUserQuery.queryKey, user),
  });
}

/**
 * True while the cart of the browser still has to move into the account, as right after a sign-in
 * from the cart. A merge that failed for good does not hold checkout back.
 */
export function useIsCartMoving(): boolean {
  const statuses = useMutationState({
    filters: { mutationKey: MERGE_KEY },
    select: ({ state }) => state.status,
  });
  if (statuses.includes('pending')) return true;
  return readGuestCart().length > 0 && !statuses.includes('error');
}
