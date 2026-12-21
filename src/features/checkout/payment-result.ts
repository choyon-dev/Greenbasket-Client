import type { CustomerOrderDetails } from '@/features/orders/order-schemas';
import { formatDateTime, formatTaka } from '@/lib/format';

export type PaymentTone = 'done' | 'waiting' | 'problem';

export interface PaymentResult {
  tone: PaymentTone;
  title: string;
  text: string;
}

/**
 * What the page says. The server decides whether anything was paid; `isCancelled`, from the address
 * that the provider sends back, only explains an unpaid order.
 */
export function getPaymentResult(order: CustomerOrderDetails, isCancelled: boolean): PaymentResult {
  const { status, paymentStatus, paymentMethod, canPayOnline, paymentExpiresAt } = order;
  if (paymentStatus === 'refunded') {
    return { tone: 'done', title: 'Payment refunded', text: 'Your money is on its way back.' };
  }
  if (status === 'cancelled') {
    return {
      tone: 'problem',
      title: 'This order was cancelled',
      text:
        paymentStatus === 'paid'
          ? 'Your payment arrived after the order was cancelled. The store will send it back.'
          : 'You were not charged. Please order again.',
    };
  }
  if (paymentStatus === 'paid') {
    return status === 'pending'
      ? {
          tone: 'done',
          title: 'Payment received',
          text: 'The store checks the payment and then confirms your order.',
        }
      : { tone: 'done', title: 'Payment received', text: 'Thank you. Your order is confirmed.' };
  }
  if (paymentMethod === 'cod') {
    return {
      tone: 'done',
      title: 'Order placed',
      text: `You pay ${formatTaka(order.grandTotal)} in cash when your order arrives.`,
    };
  }
  if (paymentStatus === 'failed') {
    return {
      tone: 'problem',
      title: 'The payment did not work',
      text: canPayOnline ? 'You were not charged. You can try again.' : 'You were not charged.',
    };
  }
  const deadline = paymentExpiresAt ? ` until ${formatDateTime(paymentExpiresAt)}` : '';
  if (isCancelled) {
    return {
      tone: 'problem',
      title: 'Payment cancelled',
      text: `You left the payment page, so you were not charged. Your order waits for its payment${deadline}.`,
    };
  }
  return {
    tone: 'waiting',
    title: 'Waiting for the payment',
    text: 'If you have just paid, wait a moment. This page updates by itself.',
  };
}
