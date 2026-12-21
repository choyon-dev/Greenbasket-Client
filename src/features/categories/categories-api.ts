import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { aisleColourSchema, type AisleColour } from '@/features/catalogue/aisle-colour';
import { apiCommand, apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';

const pickSchema = z.object({
  id: z.string(),
  name: z.string(),
  unit: z.string(),
  imageUrl: z.string().nullable(),
  isVisible: z.boolean(),
});

const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  parentId: z.string().nullable(),
  path: z.string(),
  depth: z.number(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  /** As the shop shows it: its own, or the one of its parent. */
  colour: aisleColourSchema,
  /** Null when it wears the colour of its parent. */
  ownColour: aisleColourSchema.nullable(),
  isActive: z.boolean(),
  headline: z.string().nullable(),
  about: z.string().nullable(),
  picks: z.array(pickSchema),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
});

export type Category = z.infer<typeof categorySchema>;
export type CategoryPick = z.infer<typeof pickSchema>;

export interface CategoryInput {
  name: string;
  slug?: string;
  parentId: string | null;
  description: string | null;
  imageUrl: string | null;
  /** Null takes the colour of the parent; left out, the shop chooses one. */
  colour?: AisleColour | null;
  isActive: boolean;
  headline: string | null;
  about: string | null;
  pickIds: string[];
  seoTitle: string | null;
  seoDescription: string | null;
}

export function useAdminCategories() {
  return useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: ({ signal }) =>
      apiRequest('/admin/categories', { schema: z.array(categorySchema), signal }),
  });
}

/** Creates a category, or changes the one with the given ID. */
export function useSaveCategory(id: string | undefined, onSaved: () => void) {
  return useAdminMutation({
    mutationFn: (body: CategoryInput) =>
      apiRequest(id ? `/admin/categories/${id}` : '/admin/categories', {
        method: id ? 'PATCH' : 'POST',
        body,
        schema: categorySchema,
      }),
    onSuccess: onSaved,
  });
}

export function useDeleteCategory(onDeleted: () => void) {
  return useAdminMutation({
    mutationFn: (id: string) => apiCommand(`/admin/categories/${id}`, { method: 'DELETE' }),
    onSuccess: onDeleted,
  });
}

/** Arranges the children of one parent, or the top of the tree. */
export function useArrangeCategories() {
  return useAdminMutation({
    mutationFn: ({ ids, parentId }: { ids: string[]; parentId: string | null }) =>
      apiRequest('/admin/categories/order', {
        method: 'PUT',
        body: { ids, parentId },
        schema: z.array(categorySchema),
      }),
  });
}
