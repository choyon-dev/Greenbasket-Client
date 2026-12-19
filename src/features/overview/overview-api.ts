import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { REFRESH_INTERVAL_MS } from '@/features/orders/admin-orders-api';
import { adminOrderSummarySchema } from '@/features/orders/order-schemas';
import { orderStatusSchema } from '@/features/orders/order-status';
import { apiRequest, toQueryString } from '@/lib/api-client';
import { getDhakaDay } from '@/lib/format';

const summarySchema = z.object({
  customers: z.number(),
  activeProducts: z.number(),
  lowStockProducts: z.number(),
  categories: z.number(),
  orders: z.object({ total: z.number(), byStatus: z.record(orderStatusSchema, z.number()) }),
  sales: z.object({
    grossOrderValue: z.number(),
    collectedCod: z.number(),
    onlineRevenue: z.number(),
    refundsDue: z.number(),
  }),
  topProducts: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      imageUrl: z.string().nullable(),
      quantity: z.number(),
    }),
  ),
  recentOrders: z.array(adminOrderSummarySchema),
  queue: z.object({ count: z.number(), next: adminOrderSummarySchema.nullable() }),
});

const salesTotalsSchema = z.object({
  orderCount: z.number(),
  grossOrderValue: z.number(),
  collected: z.number(),
});

const salesSchema = z.object({
  from: z.string(),
  to: z.string(),
  periods: z.array(salesTotalsSchema.extend({ period: z.string() })),
  totals: salesTotalsSchema,
  previousTotals: salesTotalsSchema,
});

export type AdminSummary = z.infer<typeof summarySchema>;
export type Sales = z.infer<typeof salesSchema>;
export type SalesPeriod = Sales['periods'][number];

export const SALES_RANGES = {
  week: { label: '7 days', days: 7, groupBy: 'day' },
  month: { label: '30 days', days: 30, groupBy: 'day' },
  year: { label: '12 months', days: 365, groupBy: 'month' },
} as const;

export type SalesRange = keyof typeof SALES_RANGES;

export function useAdminSummary() {
  return useQuery({
    queryKey: ['admin', 'summary'],
    queryFn: ({ signal }) =>
      apiRequest('/admin/dashboard/summary', { schema: summarySchema, signal }),
    refetchInterval: REFRESH_INTERVAL_MS,
  });
}

export function useSales(range: SalesRange) {
  const { days, groupBy } = SALES_RANGES[range];
  return useQuery({
    queryKey: ['admin', 'sales', range],
    queryFn: ({ signal }) => {
      const now = new Date();
      const query = toQueryString({
        groupBy,
        from: getDhakaDay(now, 1 - days),
        to: getDhakaDay(now),
      });
      return apiRequest(`/admin/dashboard/sales${query}`, { schema: salesSchema, signal });
    },
    placeholderData: keepPreviousData,
  });
}
