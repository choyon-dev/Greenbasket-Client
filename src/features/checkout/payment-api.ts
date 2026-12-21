import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { customerOrderDetailsSchema } from '@/features/orders/order-schemas';
import { apiRequest } from '@/lib/api-client';

const WAITING_INTERVAL_MS = 4_000;

/**
 * Opens the payment page of the provider. Card details are entered only there, never in the shop.
 * The browser leaves the shop, so nothing after this runs.
 */
export async function startPayment(orderId: string): Promise<void> {
  const { paymentUrl } = await apiRequest('/payments/start', {
    method: 'POST',
    body: { orderId },
    schema: z.object({ paymentUrl: z.url({ protocol: /^https$/ }) }),
  });
  window.location.assign(paymentUrl);
}

export function useStartPayment(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => startPayment(orderId),
    onError: () => queryClient.invalidateQueries({ queryKey: ['account'] }),
  });
}

/**
 * Asks the server to check the payment with the provider. The address of a page proves nothing, so
 * only this answer decides what the customer sees.
 */
export function usePaymentResult(orderId: string) {
  return useQuery({
    queryKey: ['account', 'payment-result', orderId],
    queryFn: ({ signal }) =>
      apiRequest('/payments/refresh', {
        method: 'POST',
        body: { orderId },
        schema: customerOrderDetailsSchema,
        signal,
      }),
    // The bank may need a moment. A finished payment does not change any more.
    refetchInterval: ({ state }) =>
      state.data?.paymentStatus === 'pending' ? WAITING_INTERVAL_MS : false,
  });
}
