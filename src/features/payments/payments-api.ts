import { z } from 'zod';
import { paymentMethodSchema, paymentStatusSchema } from '@/features/orders/order-status';
import { apiRequest } from '@/lib/api-client';
import { useAdminMutation } from '@/lib/use-admin-mutation';
import { usePageData } from '@/lib/use-page-data';

const PAGE_SIZE = 12;

const refundStatusSchema = z.enum(['none', 'required', 'completed']);

export const REFUND_STATUS_LABELS: Record<z.infer<typeof refundStatusSchema>, string> = {
  none: 'No refund',
  required: 'Refund due',
  completed: 'Refund completed',
};

const adminPaymentSchema = z.object({
  id: z.string(),
  orderId: z.string(),
  provider: paymentMethodSchema,
  transactionId: z.string(),
  providerReference: z.string().nullable(),
  amount: z.number(),
  status: paymentStatusSchema,
  refundStatus: refundStatusSchema,
  refundReference: z.string().nullable(),
  isHighRisk: z.boolean(),
  createdAt: z.string(),
});

export type AdminPayment = z.infer<typeof adminPaymentSchema>;

export function useAdminPayments(filters: Record<string, string | number>) {
  return usePageData({
    queryKey: ['admin', 'payments'],
    path: '/admin/payments',
    schema: adminPaymentSchema,
    params: { ...filters, limit: PAGE_SIZE },
  });
}

/** The server sends the money back through the payment provider. */
export function useRefund(paymentId: string, onDone: () => void) {
  return useAdminMutation({
    mutationFn: () =>
      apiRequest(`/admin/payments/${paymentId}/refund`, {
        method: 'POST',
        schema: adminPaymentSchema,
      }),
    onSuccess: onDone,
  });
}
