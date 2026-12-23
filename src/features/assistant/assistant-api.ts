import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { productSchema } from '@/features/catalogue/catalogue-api';
import { orderStatusSchema } from '@/features/orders/order-status';
import { apiRequest } from '@/lib/api-client';

export const MAX_QUESTION_LENGTH = 500;
/** The end of the conversation that goes with a question, so follow-ups make sense. */
const MAX_HISTORY = 6;
const MAX_HISTORY_TEXT = 2000;

/**
 * Something the assistant offers to do. The server only sends actions for this customer's orders
 * and the shop's products, and nothing happens until the customer presses the button.
 */
const actionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('cart'),
    /** The order that is bought again, or null for suggestions. */
    fromOrderNumber: z.string().nullable(),
    items: z.array(z.object({ product: productSchema, quantity: z.number() })),
    /** Products of the order that the shop does not sell now. */
    unavailable: z.array(z.string()),
  }),
  z.object({
    type: z.literal('order'),
    orderId: z.string(),
    orderNumber: z.string(),
    status: orderStatusSchema,
  }),
  z.object({
    type: z.literal('review'),
    product: productSchema,
    rating: z.number().nullable(),
    text: z.string(),
  }),
]);

export type AssistantAction = z.infer<typeof actionSchema>;

export const answerSchema = z.object({
  /** Plain text. It is never read as HTML or Markdown. */
  reply: z.string(),
  /** Real products of the shop that the answer is about. */
  products: z.array(productSchema),
  actions: z.array(actionSchema),
  /** Pages of the shop. The server keeps only paths that it offered, so they stay inside it. */
  links: z.array(z.object({ path: z.string().startsWith('/'), title: z.string() })).default([]),
});

export type AssistantLink = z.infer<typeof answerSchema>['links'][number];

export type AssistantAnswer = z.infer<typeof answerSchema>;

export interface AssistantTurn {
  from: 'customer' | 'assistant';
  text: string;
}

export interface AssistantQuestion {
  message: string;
  /** Earlier messages, oldest first. */
  history: AssistantTurn[];
  /** Customers ask with their account, so the answer can be about their orders. */
  isCustomer: boolean;
  orderNumber: string | null;
}

/** The end of the conversation, in the size the server takes. */
export const toHistory = (history: AssistantTurn[]) =>
  history
    .slice(-MAX_HISTORY)
    .map(({ from, text }) => ({ from, text: text.slice(0, MAX_HISTORY_TEXT) }));

export function useAskAssistant() {
  return useMutation({
    mutationFn: ({ message, history, isCustomer, orderNumber }: AssistantQuestion) =>
      isCustomer
        ? apiRequest('/assistant/account', {
            method: 'POST',
            body: { message, orderNumber, history: toHistory(history) },
            schema: answerSchema,
          })
        : apiRequest('/assistant/chat', {
            method: 'POST',
            body: { message, history: toHistory(history) },
            schema: answerSchema,
          }),
  });
}
