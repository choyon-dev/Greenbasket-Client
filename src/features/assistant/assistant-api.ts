import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { productSchema } from '@/features/catalogue/catalogue-api';
import { apiRequest } from '@/lib/api-client';

export const MAX_QUESTION_LENGTH = 500;

const answerSchema = z.object({
  /** Plain text. It is never read as HTML or Markdown. */
  reply: z.string(),
  /** Real products of the shop that the answer is about. */
  products: z.array(productSchema),
});

export type AssistantAnswer = z.infer<typeof answerSchema>;

export function useAskAssistant() {
  return useMutation({
    mutationFn: (message: string) =>
      apiRequest('/assistant/chat', { method: 'POST', body: { message }, schema: answerSchema }),
  });
}
