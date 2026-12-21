import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { categorySchema, productSchema } from '@/features/catalogue/catalogue-api';
import { apiRequest } from '@/lib/api-client';

const categoryPageSchema = z.object({
  category: categorySchema.extend({
    headline: z.string().nullable(),
    about: z.string().nullable(),
    seoTitle: z.string().nullable(),
    seoDescription: z.string().nullable(),
  }),
  /** From the top of the tree down to the parent. */
  ancestors: z.array(categorySchema),
  children: z.array(categorySchema),
  /** Products of the branch chosen in the dashboard, only those the shop shows. */
  picks: z.array(productSchema),
});

export type CategoryPage = z.infer<typeof categoryPageSchema>;

/** Everything the dashboard set for the page of a category. `path` such as `rice-grains/rice`. */
export function useCategoryPage(path: string | undefined) {
  return useQuery({
    queryKey: ['catalogue', 'category-page', path],
    queryFn: ({ signal }) =>
      apiRequest(`/categories/by-path/${path ?? ''}`, { schema: categoryPageSchema, signal }),
    enabled: path !== undefined,
  });
}
