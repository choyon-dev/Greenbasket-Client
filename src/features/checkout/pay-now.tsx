import { ErrorNotice } from '@/components/error-notice';
import type { CustomerOrderDetails } from '@/features/orders/order-schemas';
import { formatDateTime, formatTaka } from '@/lib/format';
import { useStartPayment } from './payment-api';

/** Shown while the server still accepts a payment for the order. */
export function PayNow({ order }: { order: CustomerOrderDetails }) {
  const payment = useStartPayment(order.id);
  if (!order.canPayOnline) return null;

  return (
    <div className="flex flex-col gap-3">
      {payment.error && <ErrorNotice error={payment.error} />}
      <button
        type="button"
        className="btn btn-primary btn-lg self-start"
        // Stays disabled after success, because the browser is leaving the shop.
        disabled={payment.isPending || payment.isSuccess}
        onClick={() => payment.mutate()}
      >
        {payment.isPending || payment.isSuccess
          ? 'Opening payment page…'
          : `Pay ${formatTaka(order.grandTotal)} now`}
      </button>
      {order.paymentExpiresAt && (
        <p className="text-sm">
          Pay before {formatDateTime(order.paymentExpiresAt)}. After that, the order is cancelled.
        </p>
      )}
    </div>
  );
}
