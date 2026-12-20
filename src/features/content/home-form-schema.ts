import { z } from 'zod';
import { aisleColourSchema } from '@/features/catalogue/aisle-colour';
import { sectionKeySchema, type HomeContent, type HomeContentInput } from './home-content-api';

const headingSchema = z.string().trim().min(2, 'Enter at least 2 characters.').max(80);

const textItemsSchema = z.array(
  z.object({
    title: headingSchema,
    text: z.string().trim().min(2, 'Enter at least 2 characters.').max(200),
  }),
);

const chosenProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  unit: z.string(),
  imageUrl: z.string().nullable(),
  isVisible: z.boolean(),
});

/** One question per line. Empty lines do not count. */
const questionsSchema = z
  .array(z.string())
  .transform((lines) => lines.map((line) => line.trim()).filter(Boolean))
  .refine((questions) => questions.length >= 2 && questions.length <= 6, {
    message: 'Write 2 to 6 questions.',
  })
  .refine((questions) => questions.every(({ length }) => length >= 2 && length <= 120), {
    message: 'Every question needs 2 to 120 characters.',
  })
  .refine((questions) => new Set(questions).size === questions.length, {
    message: 'Write every question only once.',
  });

/** The server allows the same times. */
export const SLIDE_SECONDS = { min: 3, max: 15 };
const secondsMessage = `Enter a whole number from ${SLIDE_SECONDS.min} to ${SLIDE_SECONDS.max}.`;

export const homeFormSchema = z.object({
  aisles: z.array(
    z.object({
      category: z.object({
        id: z.string(),
        name: z.string(),
        colour: aisleColourSchema,
        isActive: z.boolean(),
      }),
      product: chosenProductSchema.nullable(),
      heading: z.string().trim().max(20, 'Use at most 20 letters.'),
      text: z.string().trim().max(120, 'Use at most 120 letters.'),
    }),
  ),
  aisleSlides: z.object({
    isAutomatic: z.boolean(),
    seconds: z
      .int(secondsMessage)
      .min(SLIDE_SECONDS.min, secondsMessage)
      .max(SLIDE_SECONDS.max, secondsMessage),
  }),
  sections: z.array(
    z.object({
      key: sectionKeySchema,
      heading: headingSchema,
      isVisible: z.boolean(),
    }),
  ),
  featuredProducts: z.array(chosenProductSchema),
  benefits: textItemsSchema,
  orderSteps: textItemsSchema,
  assistantQuestions: questionsSchema,
});

export type HomeFormValues = HomeContent;

export function toHomeInput({
  aisles,
  featuredProducts,
  ...content
}: HomeFormValues): HomeContentInput {
  return {
    ...content,
    aisles: aisles.map(({ category, product, heading, text }) => ({
      categoryId: category.id,
      productId: product?.id ?? null,
      heading,
      text,
    })),
    featuredProductIds: featuredProducts.map(({ id }) => id),
  };
}
