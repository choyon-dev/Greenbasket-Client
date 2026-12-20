import { z } from 'zod';
import {
  sectionKeySchema,
  type ChosenProduct,
  type HomeContent,
  type HomeContentInput,
} from './home-content-api';

const headingSchema = z.string().trim().min(2, 'Enter at least 2 characters.').max(80);

const textItemsSchema = z.array(
  z.object({
    title: headingSchema,
    text: z.string().trim().min(2, 'Enter at least 2 characters.').max(200),
  }),
);

const chosenProductsSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    unit: z.string(),
    imageUrl: z.string().nullable(),
    isVisible: z.boolean(),
  }),
);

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
      key: sectionKeySchema,
      heading: headingSchema,
      isVisible: z.boolean(),
    }),
  ),
  bagProducts: chosenProductsSchema,
  featuredProducts: chosenProductsSchema,
  benefits: textItemsSchema,
  orderSteps: textItemsSchema,
  assistantQuestions: questionsSchema,
});

export type HomeFormValues = HomeContent;

const getIds = (products: ChosenProduct[]) => products.map(({ id }) => id);

export function toHomeInput({
  bagProducts,
  featuredProducts,
  ...content
}: HomeFormValues): HomeContentInput {
  return {
    ...content,
    bagProductIds: getIds(bagProducts),
    featuredProductIds: getIds(featuredProducts),
  };
}
