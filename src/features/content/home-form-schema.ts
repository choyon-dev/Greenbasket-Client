import { z } from 'zod';
import type { HomeContent, HomeContentInput } from './home-content-api';

const headingSchema = z.string().trim().min(2, 'Enter at least 2 characters.').max(80);

const textItemsSchema = z.array(
  z.object({
    title: headingSchema,
    text: z.string().trim().min(2, 'Enter at least 2 characters.').max(200),
  }),
);

export const homeFormSchema = z.object({
  heroSlides: z.array(
    z.object({
      heading: headingSchema,
      text: z.string().trim().max(300),
      imageUrl: z.string().nullable(),
      imageAlt: z.string().trim().max(150),
      buttonLabel: z.string().trim().min(2, 'Enter at least 2 characters.').max(40),
      link: z
        .string()
        .trim()
        .max(300)
        .regex(/^\/(?![/\\])[^\s\\]*$/, 'Start with /, for example /shop.'),
    }),
  ),
  sections: z.array(
    z.object({
      key: z.enum(['categories', 'featured', 'offers', 'order_steps', 'benefits']),
      heading: headingSchema,
      isVisible: z.boolean(),
    }),
  ),
  featuredProducts: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      unit: z.string(),
      imageUrl: z.string().nullable(),
      isVisible: z.boolean(),
    }),
  ),
  benefits: textItemsSchema,
  orderSteps: textItemsSchema,
});

export type HomeFormValues = HomeContent;

export function toHomeInput({ featuredProducts, ...content }: HomeFormValues): HomeContentInput {
  return { ...content, featuredProductIds: featuredProducts.map(({ id }) => id) };
}
