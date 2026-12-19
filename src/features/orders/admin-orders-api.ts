import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiPageRequest, apiRequest, toQueryString } from '@/lib/api-client';
import { adminOrderDetailsSchema, adminOrderSummarySchema } from './order-schemas';
import type { OrderStatus } from './order-status';

const PAGE_SIZE = 10;

/** New orders appear without a reload while the page is visible. */
export const REFRESH_INTERVAL_MS = 30_000;

export interface AdminOrderFilters {
  page: number;
  search: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  from: string;
  to: string;
}

export function useAdminOrders(filters: AdminOrderFilters) {
  return useQuery({
    queryKey: ['admin', 'orders', filters],
    queryFn: ({ signal }) =>
      apiPageRequest(`/admin/orders${toQueryString({ ...filters, limit: PAGE_SIZE })}`, {
        schema: adminOrderSummarySchema,
        signal,
      }),
    // Keeps the table in place while the next page loads.
    placeholderData: keepPreviousData,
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
