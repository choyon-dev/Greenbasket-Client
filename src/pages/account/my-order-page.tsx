import { m } from 'motion/react';
import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { FormSkeleton } from '@/components/skeletons';
import { useCancelMyOrder, useMyOrder } from '@/features/account/account-api';
import { AskAboutOrderButton } from '@/features/assistant/account-assistant';
import { PayNow } from '@/features/checkout/pay-now';
import { CancelOrderForm } from '@/features/orders/cancel-order-form';
import type { CustomerOrderDetails } from '@/features/orders/order-schemas';
import {
  OrderDeliverySection,
  OrderHistorySection,
  OrderItemsSection,
} from '@/features/orders/order-sections';
import { PAYMENT_METHOD_LABELS } from '@/features/orders/order-status';
import { OrderStatusLabel, PaymentStatusLabel } from '@/features/orders/status-label';
import { useStore } from '@/features/store/use-store';

/** Says what happens with money that was already paid for a cancelled order. */
function RefundNotice({ payments }: { payments: CustomerOrderDetails['payments'] }) {
  const { data: store } = useStore();
  if (payments.some(({ refundStatus }) => refundStatus === 'required')) {
    const contact = [store?.contact.phone, store?.contact.email].filter(Boolean).join(' or ');
    return (
      <div className="rounded-field bg-tint-butter px-4 py-3">
        <p>The store will send your payment back.</p>
        {contact && <p>Questions about the refund? Contact {contact}.</p>}
        {store?.supportInfo && <p>{store.supportInfo}</p>}
      </div>
    );
  }
  if (payments.some(({ refundStatus }) => refundStatus === 'completed')) {
    return <p className="rounded-field bg-tint-mint px-4 py-3">Your payment was refunded.</p>;
  }
  return null;
}

function Cancellation({ order }: { order: CustomerOrderDetails }) {
  const [isCancelling, setIsCancelling] = useState(false);
  const cancellation = useCancelMyOrder(order.id);
  if (!order.canCustomerCancel) return null;

  return (
    <div className="flex flex-col gap-3">
      {cancellation.error && <ErrorNotice error={cancellation.error} />}
      {isCancelling ? (
        <CancelOrderForm
          note="A cancelled order cannot be opened again."
          isPending={cancellation.isPending}
          onCancelOrder={(reason) => cancellation.mutate(reason)}
          onKeep={() => setIsCancelling(false)}
        />
      ) : (
        <button type="button" className="btn self-start" onClick={() => setIsCancelling(true)}>
          Cancel order
        </button>
      )}
    </div>
  );
}

/** Set by checkout, so only the visit that placed the order says so. */
interface OrderPageState {
  isNew?: boolean;
}

export function MyOrderPage() {
  const { orderId = '' } = useParams();
  const { data: order, error, refetch } = useMyOrder(orderId);
  const isNew = (useLocation().state as OrderPageState | null)?.isNew === true;

  return (
    <>
      <PageHeader
        title={order?.orderNumber ?? 'Order'}
        action={
          <Link to="/account/orders" className="link">
            All my orders
          </Link>
        }
      />
      <div className="rounded-box bg-base-100 p-5 sm:p-6">
        {order ? (
          <div className="flex flex-col gap-5">
            {isNew && (
              <m.div
                role="status"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-box bg-tint-mint p-4"
              >
                <p className="text-xl font-bold">Order placed</p>
                <p>
                  Thank you. We will call {order.delivery.phone} if anything is unclear. You can
                  follow every step here.
                </p>
              </m.div>
            )}
            <h2 className="sr-only">Order details</h2>
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusLabel status={order.status} />
              <PaymentStatusLabel status={order.paymentStatus} />
              <span>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
            </div>
            <RefundNotice payments={order.payments} />
            <PayNow order={order} />
            <Cancellation order={order} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <AskAboutOrderButton orderNumber={order.orderNumber} />
              <Link to={`/account/orders/${order.id}/receipt`} className="link">
                Open receipt
              </Link>
            </div>
            <OrderItemsSection order={order} />
            <OrderDeliverySection order={order} />
            <OrderHistorySection history={order.statusHistory} />
          </div>
        ) : error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <FormSkeleton label="Loading your order" />
        )}
      </div>
    </>
  );
}
