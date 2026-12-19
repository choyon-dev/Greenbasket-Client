import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiCommand, apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';

/** The same words as in the addresses of the server and of the dashboard. */
export type ContentKind = 'pages' | 'posts';

/** The footer of a shop has few pages, so they fit into one request. */
const PAGE_SIZE: Record<ContentKind, number> = { pages: 48, posts: 12 };

const contentSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  body: z.string(),
  isPublished: z.boolean(),
  updatedAt: z.string(),
  showInFooter: z.boolean().optional(),
  excerpt: z.string().nullish(),
  coverImageUrl: z.string().nullish(),
  publishedAt: z.string().nullish(),
});

export type Content = z.infer<typeof contentSchema>;

export function useContentList(kind: ContentKind, params: { search?: string; page?: number }) {
  return usePageData({
    queryKey: ['admin', kind],
    path: `/admin/${kind}`,
    schema: contentSchema,
    params: { ...params, limit: PAGE_SIZE[kind] },
  });
}

export function useContent(kind: ContentKind, id: string) {
  return useQuery({
    queryKey: ['admin', kind, 'one', id],
    queryFn: ({ signal }) => apiRequest(`/admin/${kind}/${id}`, { schema: contentSchema, signal }),
  });
}

/** Creates a page or post, or changes the one with the given ID. */
export function useSaveContent<Body>(
  kind: ContentKind,
  id: string | undefined,
  onSaved: (content: Content) => void,
) {
  return useAdminMutation({
    mutationFn: (body: Body) =>
      apiRequest(id ? `/admin/${kind}/${id}` : `/admin/${kind}`, {
        method: id ? 'PATCH' : 'POST',
        body,
        schema: contentSchema,
      }),
    onSuccess: onSaved,
  });
}

export function useDeleteContent(kind: ContentKind, onDeleted: () => void) {
  return useAdminMutation({
    mutationFn: (id: string) => apiCommand(`/admin/${kind}/${id}`, { method: 'DELETE' }),
    onSuccess: onDeleted,
  });
}

export function useArrangePages() {
  return useAdminMutation({
    mutationFn: (ids: string[]) =>
      apiCommand('/admin/pages/order', { method: 'PUT', body: { ids } }),
  });
}
