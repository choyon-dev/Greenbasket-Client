import { CircleAlert, CircleCheck, Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { FormSkeleton } from '@/components/skeletons';
import { PayNow } from '@/features/checkout/pay-now';
import { usePaymentResult } from '@/features/checkout/payment-api';
import { getPaymentResult, type PaymentTone } from '@/features/checkout/payment-result';
import { PAYMENT_METHOD_LABELS } from '@/features/orders/order-status';
import { PageTitle } from '@/features/store/page-title';
import { formatTaka } from '@/lib/format';

const TONES: Record<PaymentTone, { icon: ReactNode; className: string }> = {
  done: { icon: <CircleCheck aria-hidden="true" className="size-9" />, className: 'bg-tint-mint' },
  waiting: { icon: <Clock aria-hidden="true" className="size-9" />, className: 'bg-base-200' },
  problem: {
    icon: <CircleAlert aria-hidden="true" className="size-9" />,
    className: 'bg-tint-peach',
  },
};

/** The customer lands here after the payment page, whatever happened there. */
export function PaymentResultPage() {
  const { orderId = '' } = useParams();
  const [params] = useSearchParams();
  const { data: order, error, refetch } = usePaymentResult(orderId);

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 pt-8 pb-20">
        <PageTitle title="Payment" />
        <h1 className="mb-6 font-title text-[clamp(2.75rem,7vw,5rem)] leading-[0.9] font-black">
          Checking your payment
        </h1>
        {error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <FormSkeleton label="Checking your payment" />
        )}
      </div>
    );
  }

  const { tone, title, text } = getPaymentResult(order, params.get('outcome') === 'cancelled');
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 pt-8 pb-20">
      <PageTitle title={title} />
      <div role="status" className="flex flex-col gap-4">
        <span className={`grid size-16 place-items-center rounded-full ${TONES[tone].className}`}>
          {TONES[tone].icon}
        </span>
        <h1 className="font-title text-[clamp(2.75rem,7vw,5rem)] leading-[0.9] font-black">
          {title}
        </h1>
        <p className="max-w-prose text-lg">{text}</p>
      </div>
      <dl className="grid gap-3 rounded-box bg-base-200 p-5 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-base-content/75">Order</dt>
          <dd className="font-semibold">{order.orderNumber}</dd>
        </div>
        <div>
          <dt className="text-sm text-base-content/75">Total</dt>
          <dd className="font-semibold tabular-nums">{formatTaka(order.grandTotal)}</dd>
        </div>
        <div>
          <dt className="text-sm text-base-content/75">Payment</dt>
          <dd className="font-semibold">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd>
        </div>
      </dl>
      <PayNow order={order} />
      <div className="flex flex-wrap gap-3">
        <Link to={`/account/orders/${order.id}`} className="btn btn-primary">
          View order
        </Link>
        <Link to="/shop" className="btn">
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
