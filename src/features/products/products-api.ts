import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiCommand, apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';

const PAGE_SIZE = 12;
const HISTORY_PAGE_SIZE = 8;

export const stockStatusSchema = z.enum(['in_stock', 'low_stock', 'out_of_stock']);
export type StockStatus = z.infer<typeof stockStatusSchema>;

export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  in_stock: 'In stock',
  low_stock: 'Low stock',
  out_of_stock: 'Out of stock',
};

const adminProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  categoryId: z.string(),
  images: z.array(z.object({ url: z.string(), alt: z.string() })),
  sku: z.string().nullable(),
  unit: z.string(),
  regularPrice: z.number(),
  sellingPrice: z.number(),
  discountPercent: z.number(),
  stock: z.number(),
  stockStatus: stockStatusSchema,
  lowStockThreshold: z.number(),
  isPublished: z.boolean(),
  isActive: z.boolean(),
  isArchived: z.boolean(),
});

const stockMovementSchema = z.object({
  id: z.string(),
  change: z.number(),
  stockAfter: z.number(),
  reason: z.enum(['initial', 'adjustment', 'order', 'cancellation']),
  orderId: z.string().nullable(),
  note: z.string().nullable(),
  createdAt: z.string(),
});

export type AdminProduct = z.infer<typeof adminProductSchema>;
export type StockMovement = z.infer<typeof stockMovementSchema>;

export function useAdminProducts(filters: Record<string, string | number>) {
  return usePageData({
    queryKey: ['admin', 'products'],
    path: '/admin/products',
    schema: adminProductSchema,
    params: { ...filters, limit: PAGE_SIZE },
  });
}

export function useAdminProduct(id: string) {
  return useQuery({
    queryKey: ['admin', 'product', id],
    queryFn: ({ signal }) =>
      apiRequest(`/admin/products/${id}`, { schema: adminProductSchema, signal }),
  });
}

/** Creates a product, or changes the one with the given ID. */
export function useSaveProduct<Body>(
  id: string | undefined,
  onSaved?: (product: AdminProduct) => void,
) {
  return useAdminMutation({
    mutationFn: (body: Body) =>
      apiRequest(id ? `/admin/products/${id}` : '/admin/products', {
        method: id ? 'PATCH' : 'POST',
        body,
        schema: adminProductSchema,
      }),
    onSuccess: onSaved,
  });
}

export function useArchiveProduct(id: string, onArchived: () => void) {
  return useAdminMutation({
    mutationFn: () => apiCommand(`/admin/products/${id}`, { method: 'DELETE' }),
    onSuccess: onArchived,
  });
}

export function useAdjustStock(id: string, onAdjusted: () => void) {
  return useAdminMutation({
    mutationFn: (body: { change: number; note: string }) =>
      apiRequest(`/admin/products/${id}/stock`, {
        method: 'POST',
        body,
        schema: adminProductSchema,
      }),
    onSuccess: onAdjusted,
  });
}

export function useStockHistory(id: string, page: number) {
  return usePageData({
    queryKey: ['admin', 'stock-history', id],
    path: `/admin/products/${id}/stock-movements`,
    schema: stockMovementSchema,
    params: { page, limit: HISTORY_PAGE_SIZE },
  });
}
