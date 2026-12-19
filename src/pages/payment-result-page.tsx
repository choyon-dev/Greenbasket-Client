import { CircleAlert, CircleCheck, Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { FormSkeleton } from '@/components/skeletons';
import { PayNow } from '@/features/checkout/pay-now';
import { usePaymentResult } from '@/features/checkout/payment-api';
import type { CustomerOrderDetails } from '@/features/orders/order-schemas';
import { PageTitle } from '@/features/store/page-title';

interface Result {
  icon: ReactNode;
  title: string;
  text: string;
}

const ICON_CLASSES = 'size-12';

function getResult({ status, paymentStatus, canPayOnline }: CustomerOrderDetails): Result {
  const done = <CircleCheck aria-hidden="true" className={`${ICON_CLASSES} text-success`} />;
  const waiting = <Clock aria-hidden="true" className={ICON_CLASSES} />;
  const problem = <CircleAlert aria-hidden="true" className={`${ICON_CLASSES} text-error`} />;

  if (paymentStatus === 'refunded') {
    return { icon: done, title: 'Payment refunded', text: 'Your money is on its way back.' };
  }
  if (status === 'cancelled') {
    return {
      icon: problem,
      title: 'This order was cancelled',
      text:
        paymentStatus === 'paid'
          ? 'Your payment arrived after the order was cancelled. The store will send it back.'
          : 'You were not charged. Please order again.',
    };
  }
  if (paymentStatus === 'paid' && status === 'pending') {
    return {
      icon: waiting,
      title: 'Payment received',
      text: 'The store checks the payment and then confirms your order.',
    };
  }
  if (paymentStatus === 'paid') {
    return { icon: done, title: 'Payment received', text: 'Thank you. Your order is confirmed.' };
  }
  if (paymentStatus === 'failed') {
    return {
      icon: problem,
      title: 'The payment did not work',
      text: canPayOnline ? 'You were not charged. You can try again.' : 'You were not charged.',
    };
  }
  return {
    icon: waiting,
    title: 'Not paid yet',
    text: 'If you have just paid, wait a moment. This page updates by itself.',
  };
}

/** The customer lands here after the payment page, whatever happened there. */
export function PaymentResultPage() {
  const { orderId = '' } = useParams();
  const { data: order, error, refetch } = usePaymentResult(orderId);

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-lg px-4 py-20">
        <PageTitle title="Payment" />
        <h1 className="mb-6 text-3xl font-semibold">Checking your payment</h1>
        {error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <FormSkeleton label="Checking your payment" />
        )}
      </div>
    );
  }

  const { icon, title, text } = getResult(order);
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-20">
      <PageTitle title="Payment" />
      <div role="status" className="flex flex-col gap-3">
        {icon}
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="text-lg">{text}</p>
        <p>Order {order.orderNumber}</p>
      </div>
      <PayNow order={order} />
      <Link to={`/account/orders/${order.id}`} className="link self-start">
        View order
      </Link>
    </div>
  );
}
