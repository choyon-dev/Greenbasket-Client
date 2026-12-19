import { z } from 'zod';

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'ready_for_delivery',
  'out_for_delivery',
  'delivered',
  'cancelled',
] as const;

export const orderStatusSchema = z.enum(ORDER_STATUSES);
export const paymentStatusSchema = z.enum(['unpaid', 'pending', 'paid', 'failed', 'refunded']);
export const paymentMethodSchema = z.enum(['cod', 'sslcommerz']);

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  ready_for_delivery: 'Ready for delivery',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  pending: 'Payment started',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: 'Cash on delivery',
  sslcommerz: 'Online payment',
};

interface NextStep {
  status: OrderStatus;
  /** Says what the administrator does. */
  action: string;
}

/** The normal way of an order. The server checks every change again. */
export const NEXT_STEPS: Partial<Record<OrderStatus, NextStep>> = {
  pending: { status: 'confirmed', action: 'Confirm order' },
  confirmed: { status: 'processing', action: 'Start preparing' },
  processing: { status: 'ready_for_delivery', action: 'Mark as packed' },
  ready_for_delivery: { status: 'out_for_delivery', action: 'Hand to delivery' },
  out_for_delivery: { status: 'delivered', action: 'Mark as delivered' },
};
