import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';

const PAGE_SIZE = 10;

const reviewStatusSchema = z.enum(['waiting', 'approved', 'rejected']);
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;

const adminReviewSchema = z.object({
  id: z.string(),
  productId: z.string(),
  productName: z.string().nullable(),
  customerId: z.string(),
  customerName: z.string().nullable(),
  rating: z.number(),
  text: z.string(),
  status: reviewStatusSchema,
  revision: z.number(),
  date: z.string(),
});

export type AdminReview = z.infer<typeof adminReviewSchema>;

export function useAdminReviews(filters: { status: string; page: number }) {
  return usePageData({
    queryKey: ['admin', 'reviews'],
    path: '/admin/reviews',
    schema: adminReviewSchema,
    params: { ...filters, limit: PAGE_SIZE },
  });
}

/** Sends the revision that was read, so a text that changed in the meantime is not approved. */
export function useDecideReview({ id, revision }: AdminReview) {
  return useAdminMutation({
    mutationFn: (status: Exclude<ReviewStatus, 'waiting'>) =>
      apiRequest(`/admin/reviews/${id}`, {
        method: 'PATCH',
        body: { status, revision },
        schema: adminReviewSchema,
      }),
  });
}
