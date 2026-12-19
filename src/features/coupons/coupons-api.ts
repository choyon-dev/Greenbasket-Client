import { z } from 'zod';
import { apiCommand, apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';

const PAGE_SIZE = 12;

const couponSchema = z.object({
  id: z.string(),
  code: z.string(),
  type: z.enum(['percent', 'amount']),
  value: z.number(),
  minSubtotal: z.number().nullable(),
  maxDiscount: z.number().nullable(),
  startsOn: z.string().nullable(),
  endsOn: z.string().nullable(),
  usageLimit: z.number().nullable(),
  limitPerCustomer: z.number().nullable(),
  usedCount: z.number(),
  isActive: z.boolean(),
  state: z.enum(['active', 'scheduled', 'ended', 'used_up', 'off']),
});

export type Coupon = z.infer<typeof couponSchema>;
export type CouponInput = Omit<Coupon, 'id' | 'usedCount' | 'state'>;

export function useCoupons(filters: { search: string; page: number }) {
  return usePageData({
    queryKey: ['admin', 'coupons'],
    path: '/admin/coupons',
    schema: couponSchema,
    params: { ...filters, limit: PAGE_SIZE },
  });
}

/** Creates a coupon, or changes the one with the given ID. */
export function useSaveCoupon(id: string | undefined, onSaved: () => void) {
  return useAdminMutation({
    mutationFn: (body: CouponInput) =>
      apiRequest(id ? `/admin/coupons/${id}` : '/admin/coupons', {
        method: id ? 'PATCH' : 'POST',
        body,
        schema: couponSchema,
      }),
    onSuccess: onSaved,
  });
}

export function useDeleteCoupon(onDeleted: () => void) {
  return useAdminMutation({
    mutationFn: (id: string) => apiCommand(`/admin/coupons/${id}`, { method: 'DELETE' }),
    onSuccess: onDeleted,
  });
}
