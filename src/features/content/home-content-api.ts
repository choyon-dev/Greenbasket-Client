import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { aisleColourSchema } from '@/features/catalogue/aisle-colour';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';

export const sectionKeySchema = z.enum([
  'featured',
  'offers',
  'order_steps',
  'benefits',
  'reviews',
  'assistant',
]);
export type HomeSectionKey = z.infer<typeof sectionKeySchema>;

/** How the aisles follow each other without a tap. */
export const aisleSlidesSchema = z.object({ isAutomatic: z.boolean(), seconds: z.number() });
export type AisleSlides = z.infer<typeof aisleSlidesSchema>;

export const textItemSchema = z.object({ title: z.string(), text: z.string() });

const chosenProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  unit: z.string(),
  imageUrl: z.string().nullable(),
  isVisible: z.boolean(),
});

const aisleSchema = z.object({
  category: z.object({
    id: z.string(),
    name: z.string(),
    colour: aisleColourSchema,
    isActive: z.boolean(),
  }),
  /** Null means that the shop chooses one. */
  product: chosenProductSchema.nullable(),
  heading: z.string(),
  text: z.string(),
});

const homeContentSchema = z.object({
  aisles: z.array(aisleSchema),
  aisleSlides: aisleSlidesSchema,
  sections: z.array(
    z.object({ key: sectionKeySchema, heading: z.string(), isVisible: z.boolean() }),
  ),
  featuredProducts: z.array(chosenProductSchema),
  benefits: z.array(textItemSchema),
  orderSteps: z.array(textItemSchema),
  assistantQuestions: z.array(z.string()),
});

export type HomeContent = z.infer<typeof homeContentSchema>;
export type ChosenProduct = z.infer<typeof chosenProductSchema>;

export type HomeContentInput = Omit<HomeContent, 'aisles' | 'featuredProducts'> & {
  aisles: { categoryId: string; productId: string | null; heading: string; text: string }[];
  featuredProductIds: string[];
};

export function useHomeContent() {
  return useQuery({
    queryKey: ['admin', 'home-content'],
    queryFn: ({ signal }) =>
      apiRequest('/admin/home-content', { schema: homeContentSchema, signal }),
  });
}

export function useSaveHomeContent(onSaved: (content: HomeContent) => void) {
  return useAdminMutation({
    mutationFn: (body: HomeContentInput) =>
      apiRequest('/admin/home-content', { method: 'PATCH', body, schema: homeContentSchema }),
    onSuccess: onSaved,
  });
}
