import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { apiPageRequest, apiRequest } from '@/lib/api-client';

const REVIEWS_PER_PAGE = 6;

export const MAX_REVIEW_LENGTH = 1000;

const publicReviewSchema = z.object({
  id: z.string(),
  rating: z.number(),
  text: z.string(),
  customerName: z.string().nullable(),
  date: z.string(),
});

export type PublicReview = z.infer<typeof publicReviewSchema>;

/** Approved reviews, a few at a time. */
export function useProductReviews(slug: string) {
  return useInfiniteQuery({
    queryKey: ['catalogue', 'product', slug, 'reviews'],
    queryFn: ({ pageParam, signal }) =>
      apiPageRequest(`/products/${slug}/reviews?page=${pageParam}&limit=${REVIEWS_PER_PAGE}`, {
        schema: publicReviewSchema,
        signal,
      }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
  });
}

const ownReviewSchema = z.object({
  /** True once the product was delivered to this customer. */
  canReview: z.boolean(),
  review: z
    .object({
      rating: z.number(),
      text: z.string(),
      status: z.enum(['waiting', 'approved', 'rejected']),
    })
    .nullable(),
});

export type OwnReview = z.infer<typeof ownReviewSchema>;

const getOwnReviewKey = (productId: string) => ['reviews', 'own', productId];

/** Only for a signed-in customer. */
export function useOwnReview(productId: string, { enabled }: { enabled: boolean }) {
  return useQuery({
    queryKey: getOwnReviewKey(productId),
    queryFn: ({ signal }) =>
      apiRequest(`/reviews/${productId}`, { schema: ownReviewSchema, signal }),
    enabled,
  });
}

export function useWriteReview(productId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { rating: number; text: string }) =>
      apiRequest(`/reviews/${productId}`, { method: 'PUT', body: input, schema: ownReviewSchema }),
    onSuccess: (ownReview) => {
      queryClient.setQueryData(getOwnReviewKey(productId), ownReview);
    },
  });
}
