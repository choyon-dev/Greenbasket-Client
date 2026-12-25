import { useMutation, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';

const HISTORY_PAGE_SIZE = 8;

const fieldSchema = z.object({
  name: z.string(),
  label: z.string(),
  hint: z.string(),
  kind: z.enum(['text', 'secret', 'models']),
  isRequired: z.boolean(),
  /** Suggested while nothing is saved. */
  defaultValue: z.string().optional(),
  /** For a secret only its last characters, for example ••••4f2a. */
  value: z.string().nullable(),
});

const integrationSchema = z.object({
  name: z.string(),
  title: z.string(),
  purpose: z.string(),
  helpUrl: z.url({ protocol: /^https$/ }),
  status: z.enum(['dashboard', 'environment', 'unreadable', 'off']),
  fields: z.array(fieldSchema),
  updatedAt: z.string().nullable(),
  updatedBy: z.string().nullable(),
  openPayments: z.number(),
});

const overviewSchema = z.object({
  canSave: z.boolean(),
  webhookUrl: z.string(),
  googleRedirectUrl: z.string(),
  integrations: z.array(integrationSchema),
});

const changeSchema = z.object({
  id: z.string(),
  title: z.string(),
  action: z.enum(['saved', 'removed']),
  fields: z.array(z.string()),
  changedBy: z.string().nullable(),
  createdAt: z.string(),
});

const modelSchema = z.object({
  id: z.string(),
  name: z.string(),
  isFree: z.boolean(),
  costPerThousandQuestions: z.number().nullable(),
});

export type SelectableModel = z.infer<typeof modelSchema>;
export type Integration = z.infer<typeof integrationSchema>;
export type IntegrationField = z.infer<typeof fieldSchema>;

export function useIntegrations() {
  return useQuery({
    queryKey: ['admin', 'integrations'],
    queryFn: ({ signal }) => apiRequest('/admin/integrations', { schema: overviewSchema, signal }),
  });
}

export function useIntegrationHistory(page: number) {
  return usePageData({
    queryKey: ['admin', 'integration-history'],
    path: '/admin/integrations/history',
    schema: changeSchema,
    params: { page, limit: HISTORY_PAGE_SIZE },
  });
}

interface Confirmation {
  password: string;
  acceptsOpenPayments: boolean;
}

export interface SaveIntegration extends Confirmation {
  /** Only the changed fields. Null clears a field. */
  values: Record<string, string | null>;
}

export function useSaveIntegration(name: string, onSaved: () => void) {
  return useAdminMutation({
    mutationFn: (body: SaveIntegration) =>
      apiRequest(`/admin/integrations/${name}`, { method: 'PUT', body, schema: integrationSchema }),
    onSuccess: onSaved,
  });
}

export function useRemoveIntegration(name: string, onRemoved: () => void) {
  return useAdminMutation({
    mutationFn: (body: Confirmation) =>
      apiRequest(`/admin/integrations/${name}`, {
        method: 'DELETE',
        body,
        schema: integrationSchema,
      }),
    onSuccess: onRemoved,
  });
}

/** Tests the key and loads all models that it can use. Without a key, the saved one is used. */
export function useLoadModels(provider: string) {
  return useMutation({
    mutationFn: (apiKey: string | undefined) =>
      apiRequest(`/admin/integrations/${provider}/models`, {
        method: 'POST',
        body: { apiKey },
        schema: z.object({ models: z.array(modelSchema), maxModels: z.number() }),
      }),
  });
}

export function useTestIntegration(name: string) {
  return useMutation({
    mutationFn: () =>
      apiRequest(`/admin/integrations/${name}/test`, {
        method: 'POST',
        schema: z.object({ isWorking: z.literal(true) }),
      }),
  });
}
