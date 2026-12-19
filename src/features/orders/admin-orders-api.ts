import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';
import {
  adminOrderDetailsSchema,
  adminOrderSummarySchema,
  orderCountsSchema,
} from './order-schemas';
import type { OrderStatus } from './order-status';

const PAGE_SIZE = 10;

/** New orders appear without a reload while the page is visible. */
export const REFRESH_INTERVAL_MS = 30_000;

export function useAdminOrders(filters: Record<string, string | number>) {
  return usePageData({
    queryKey: ['admin', 'orders'],
    path: '/admin/orders',
    schema: adminOrderSummarySchema,
    params: { ...filters, limit: PAGE_SIZE },
    refetchInterval: REFRESH_INTERVAL_MS,
  });
}

export function useOrderCounts() {
  return useQuery({
    queryKey: ['admin', 'order-counts'],
    queryFn: ({ signal }) =>
      apiRequest('/admin/orders/counts', { schema: orderCountsSchema, signal }),
    refetchInterval: REFRESH_INTERVAL_MS,
  });
}

export function useAdminOrder(orderId: string) {
  return useQuery({
    queryKey: ['admin', 'order', orderId],
    queryFn: ({ signal }) =>
      apiRequest(`/admin/orders/${orderId}`, { schema: adminOrderDetailsSchema, signal }),
  });
}

export type OrderAction =
  | { type: 'advance'; status: OrderStatus }
  | { type: 'cancel'; reason: string }
  | { type: 'collect-cash' };

function sendAction(orderId: string, action: OrderAction) {
  const path = `/admin/orders/${orderId}` as const;
  const schema = adminOrderDetailsSchema;
  switch (action.type) {
    case 'advance':
      return apiRequest(`${path}/status`, {
        schema,
        method: 'PATCH',
        body: { status: action.status },
      });
    case 'cancel':
      return apiRequest(`${path}/cancel`, {
        schema,
        method: 'POST',
        body: { reason: action.reason },
      });
    case 'collect-cash':
      return apiRequest(`${path}/collect-cash`, { schema, method: 'POST' });
  }
}

export function useOrderAction(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: OrderAction) => sendAction(orderId, action),
    // Also after a failure: somebody else may have changed the order in the meantime.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });
}

export function useAddOrderNote(orderId: string, onAdded: () => void) {
  return useAdminMutation({
    mutationFn: (text: string) =>
      apiRequest(`/admin/orders/${orderId}/notes`, {
        method: 'POST',
        body: { text },
        schema: adminOrderDetailsSchema,
      }),
    onSuccess: onAdded,
  });
}
