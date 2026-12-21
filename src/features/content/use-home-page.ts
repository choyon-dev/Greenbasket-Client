import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { categorySchema, productSchema } from '@/features/catalogue/catalogue-api';
import { apiRequest } from '@/lib/api-client';
import { aisleSlidesSchema, textItemSchema } from './home-content-api';

/** An approved review, with the first name of its writer only. */
const homeReviewSchema = z.object({
  id: z.string(),
  rating: z.number(),
  text: z.string(),
  customerName: z.string().nullable(),
  date: z.string(),
  product: z.object({ name: z.string(), slug: z.string(), categoryId: z.string() }),
});

export type HomeReview = z.infer<typeof homeReviewSchema>;

/** What a section shows depends on its key. */
const homeSectionSchema = z.discriminatedUnion('key', [
  z.object({
    key: z.enum(['featured', 'offers']),
    heading: z.string(),
    items: z.array(productSchema),
  }),
  z.object({
    key: z.enum(['order_steps', 'benefits']),
    heading: z.string(),
    items: z.array(textItemSchema),
  }),
  z.object({
    key: z.literal('reviews'),
    heading: z.string(),
    items: z.array(homeReviewSchema),
    summary: z.object({ average: z.number(), count: z.number() }).nullable(),
  }),
  z.object({ key: z.literal('assistant'), heading: z.string(), items: z.array(z.string()) }),
]);

const aisleSchema = z.object({
  category: categorySchema,
  /** The large word. */
  heading: z.string(),
  text: z.string(),
  /** The large product. Like the others, it can be bought now. */
  star: productSchema,
  products: z.array(productSchema),
});

const homePageSchema = z.object({
  aisles: z.array(aisleSchema),
  aisleSlides: aisleSlidesSchema,
  sections: z.array(homeSectionSchema),
});

export type Aisle = z.infer<typeof aisleSchema>;
export type HomePage = z.infer<typeof homePageSchema>;
export type HomeSection = z.infer<typeof homeSectionSchema>;

/** The home page as the store arranged it. */
export function useHomePage() {
  return useQuery({
    queryKey: ['home'],
    queryFn: ({ signal }) => apiRequest('/home', { schema: homePageSchema, signal }),
  });
}
