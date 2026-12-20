import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { aisleColourSchema, type AisleColour } from '@/features/catalogue/aisle-colour';
import { apiCommand, apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';

const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  imageUrl: z.string().nullable(),
  colour: aisleColourSchema,
  isActive: z.boolean(),
});

export type Category = z.infer<typeof categorySchema>;

export interface CategoryInput {
  name: string;
  slug?: string;
  description: string | null;
  imageUrl: string | null;
  colour?: AisleColour;
  isActive: boolean;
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

export function useArrangeCategories() {
  return useAdminMutation({
    mutationFn: (ids: string[]) =>
      apiRequest('/admin/categories/order', {
        method: 'PUT',
        body: { ids },
        schema: z.array(categorySchema),
      }),
  });
}
