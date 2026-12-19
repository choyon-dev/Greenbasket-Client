import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import {
  customerOrderDetailsSchema,
  orderCountsSchema,
  orderSummarySchema,
} from '@/features/orders/order-schemas';
import { apiRequest } from '@/lib/api-client';
import { usePageData } from '@/lib/use-page-data';

const PAGE_SIZE = 10;

const accountSummarySchema = z.object({
  orders: orderCountsSchema,
  recentOrders: z.array(orderSummarySchema),
});

export function useAccountSummary() {
  return useQuery({
    queryKey: ['account', 'summary'],
    queryFn: ({ signal }) => apiRequest('/me/dashboard', { schema: accountSummarySchema, signal }),
  });
}

export function useMyOrders(filters: Record<string, string | number>) {
  return usePageData({
    queryKey: ['account', 'orders'],
    path: '/orders/my',
    schema: orderSummarySchema,
    params: { ...filters, limit: PAGE_SIZE },
  });
}

export function useMyOrder(id: string) {
  return useQuery({
    queryKey: ['account', 'order', id],
    queryFn: ({ signal }) =>
      apiRequest(`/orders/${id}`, { schema: customerOrderDetailsSchema, signal }),
  });
}

export function useCancelMyOrder(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) =>
      apiRequest(`/orders/${id}/cancel`, {
        method: 'POST',
        body: reason ? { reason } : {},
        schema: customerOrderDetailsSchema,
      }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['account'] }),
  });
}
