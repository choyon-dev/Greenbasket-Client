import { useMutation, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { answerSchema, toHistory, type AssistantTurn } from '@/features/assistant/assistant-api';
import { apiCommand, apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';

export const TONES = { friendly: 'Friendly', brief: 'Short and to the point' } as const;
export const LANGUAGES = {
  auto: 'The language of the question',
  en: 'Always English',
  bn: 'Always Bangla',
} as const;
export const PROVIDERS = { anthropic: 'Claude', openrouter: 'OpenRouter' } as const;
export type Provider = keyof typeof PROVIDERS;

const settingsSchema = z.object({
  isEnabled: z.boolean(),
  name: z.string().nullable(),
  greeting: z.string().nullable(),
  notes: z.string().nullable(),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })),
  tone: z.enum(['friendly', 'brief']),
  language: z.enum(['auto', 'en', 'bn']),
  // Defaults keep the page working while the server is one release behind.
  provider: z.enum(['openrouter', 'anthropic']).default('openrouter'),
  usesFallback: z.boolean().default(true),
  /** Whether a model is connected under Integrations. */
  isModelConnected: z.boolean(),
  connectedProviders: z.array(z.enum(['openrouter', 'anthropic'])).default([]),
});

export type AssistantSettings = z.infer<typeof settingsSchema>;
export type AssistantSettingsInput = Omit<
  AssistantSettings,
  'isModelConnected' | 'connectedProviders'
>;

export function useAssistantSettings() {
  return useQuery({
    queryKey: ['admin', 'assistant'],
    queryFn: ({ signal }) => apiRequest('/admin/assistant', { schema: settingsSchema, signal }),
  });
}

export function useSaveAssistantSettings(onSaved: (settings: AssistantSettings) => void) {
  return useAdminMutation({
    mutationFn: (body: AssistantSettingsInput) =>
      apiRequest('/admin/assistant', { method: 'PATCH', body, schema: settingsSchema }),
    onSuccess: onSaved,
  });
}

interface Trial {
  message: string;
  history: AssistantTurn[];
  settings: AssistantSettingsInput;
}

/** Asks with the settings on the screen, before they are saved. */
export function useTryAssistant() {
  return useMutation({
    mutationFn: ({ message, history, settings }: Trial) =>
      apiRequest('/admin/assistant/try', {
        method: 'POST',
        body: { message, history: toHistory(history), settings },
        schema: answerSchema,
      }),
  });
}

const askedQuestionSchema = z.object({
  id: z.string(),
  topic: z.string(),
  count: z.number(),
  lastAskedAt: z.string(),
});

export function useAskedQuestions() {
  return useQuery({
    queryKey: ['admin', 'assistant', 'questions'],
    queryFn: ({ signal }) =>
      apiRequest('/admin/assistant/questions', { schema: z.array(askedQuestionSchema), signal }),
  });
}

/** Removes one topic, or the whole list without an ID. */
export function useForgetQuestions() {
  return useAdminMutation({
    mutationFn: (id: string | null) =>
      apiCommand(id ? `/admin/assistant/questions/${id}` : '/admin/assistant/questions', {
        method: 'DELETE',
      }),
  });
}
