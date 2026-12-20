import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { categorySchema, productSchema } from '@/features/catalogue/catalogue-api';
import { apiRequest } from '@/lib/api-client';
import { heroSlideSchema, textItemSchema } from './home-content-api';

/** What a section shows depends on its key. */
const homeSectionSchema = z.discriminatedUnion('key', [
  z.object({
    key: z.literal('categories'),
    heading: z.string(),
    items: z.array(categorySchema),
  }),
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
  z.object({ key: z.literal('assistant'), heading: z.string(), items: z.array(z.string()) }),
]);

const homePageSchema = z.object({
  heroSlides: z.array(heroSlideSchema).min(1),
  bagProducts: z.array(productSchema),
  sections: z.array(homeSectionSchema),
});

export type HeroSlide = z.infer<typeof heroSlideSchema>;
export type HomePage = z.infer<typeof homePageSchema>;
export type HomeSection = z.infer<typeof homeSectionSchema>;

/** The home page as the store arranged it. */
export function useHomePage() {
  return useQuery({
    queryKey: ['home'],
    queryFn: ({ signal }) => apiRequest('/home', { schema: homePageSchema, signal }),
  });
}
