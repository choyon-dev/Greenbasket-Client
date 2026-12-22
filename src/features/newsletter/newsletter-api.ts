import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { apiCommand, apiDownload, apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';

const PAGE_SIZE = 20;

const statusSchema = z.enum(['pending', 'confirmed']);

export const SUBSCRIBER_STATUS_LABELS: Record<z.infer<typeof statusSchema>, string> = {
  pending: 'Waiting for confirmation',
  confirmed: 'Confirmed',
};

const subscriberSchema = z.object({
  id: z.string(),
  email: z.string(),
  status: statusSchema,
  confirmedAt: z.string().nullable(),
  createdAt: z.string(),
});

export type Subscriber = z.infer<typeof subscriberSchema>;

export function useSubscribe() {
  return useMutation({
    mutationFn: (email: string) => apiCommand('/newsletter', { method: 'POST', body: { email } }),
  });
}

/** For the links in the emails. */
export function useNewsletterLink() {
  return useMutation({
    mutationFn: ({ action, token }: { action: 'confirm' | 'unsubscribe'; token: string }) =>
      apiCommand(`/newsletter/${action}`, { method: 'POST', body: { token } }),
  });
}

export function useSubscribers(filters: Record<string, string | number>) {
  return usePageData({
    queryKey: ['admin', 'newsletter'],
    path: '/admin/newsletter',
    schema: subscriberSchema,
    params: { ...filters, limit: PAGE_SIZE },
  });
}

export function useRemoveSubscriber() {
  return useAdminMutation({
    mutationFn: (id: string) =>
      apiRequest(`/admin/newsletter/${id}`, {
        method: 'DELETE',
        schema: z.object({ id: z.string() }),
      }),
  });
}

export function useExportSubscribers() {
  return useMutation({
    mutationFn: () => apiDownload('/admin/newsletter/export', 'newsletter.csv'),
  });
}
