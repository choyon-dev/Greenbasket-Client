import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';

const footerPageSchema = z.object({
  title: z.string(),
  slug: z.string(),
  showInFooter: z.boolean(),
});

/** Published pages, such as delivery or refunds, that the store wants in the footer. */
export function useFooterPages() {
  return useQuery({
    queryKey: ['content', 'pages'],
    queryFn: ({ signal }) => apiRequest('/pages', { schema: z.array(footerPageSchema), signal }),
    staleTime: 5 * 60_000,
    select: (pages) => pages.filter(({ showInFooter }) => showInFooter),
  });
}
