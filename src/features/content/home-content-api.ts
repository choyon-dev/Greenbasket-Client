import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';

export const heroSlideSchema = z.object({
  heading: z.string(),
  text: z.string(),
  imageUrl: z.string().nullable(),
  imageAlt: z.string(),
  buttonLabel: z.string(),
  link: z.string(),
});

export const sectionKeySchema = z.enum([
  'categories',
  'featured',
  'offers',
  'order_steps',
  'benefits',
  'assistant',
]);
export type HomeSectionKey = z.infer<typeof sectionKeySchema>;

export const textItemSchema = z.object({ title: z.string(), text: z.string() });

const chosenProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  unit: z.string(),
  imageUrl: z.string().nullable(),
  isVisible: z.boolean(),
});

const homeContentSchema = z.object({
  heroSlides: z.array(heroSlideSchema),
  sections: z.array(
    z.object({ key: sectionKeySchema, heading: z.string(), isVisible: z.boolean() }),
  ),
  bagProducts: z.array(chosenProductSchema),
  featuredProducts: z.array(chosenProductSchema),
  benefits: z.array(textItemSchema),
  orderSteps: z.array(textItemSchema),
  assistantQuestions: z.array(z.string()),
});

export type HomeContent = z.infer<typeof homeContentSchema>;
export type ChosenProduct = z.infer<typeof chosenProductSchema>;

export type HomeContentInput = Omit<HomeContent, 'bagProducts' | 'featuredProducts'> & {
  bagProductIds: string[];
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
