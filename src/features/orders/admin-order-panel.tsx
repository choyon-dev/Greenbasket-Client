import { Link } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { SidePanel } from '@/components/side-panel';
import { FormSkeleton } from '@/components/skeletons';
import { useCan } from '@/features/session/permissions';
import { AdminOrderActions } from './admin-order-actions';
import { useAdminOrder } from './admin-orders-api';
import { OrderNotes } from './order-notes';
import type { AdminOrderDetails } from './order-schemas';
import { OrderDeliverySection, OrderHistorySection, OrderItemsSection } from './order-sections';
import { PAYMENT_METHOD_LABELS } from './order-status';
import { OrderStatusLabel, PaymentStatusLabel } from './status-label';

function OrderContent({ order }: { order: AdminOrderDetails }) {
  const can = useCan();
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <OrderStatusLabel status={order.status} />
        <PaymentStatusLabel status={order.paymentStatus} />
        <span>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
      </div>

      {order.payments.some(({ refundStatus }) => refundStatus === 'required') && (
        <p className="rounded-field bg-tint-peach px-4 py-3">
          A refund is due for this order.{' '}
          {can('payments.view') && (
            <Link to="/admin/payments?refundStatus=required" className="link">
              Open refunds
            </Link>
          )}
        </p>
      )}
      {order.payments.some(({ isHighRisk }) => isHighRisk) && order.status === 'pending' && (
        <p className="rounded-field bg-tint-butter px-4 py-3">
          The payment provider marked this payment as risky. Contact the customer before you confirm
          it.
        </p>
      )}

      <AdminOrderActions order={order} />
      <Link to={`/admin/orders/${order.id}/receipt`} className="link self-start">
        Open receipt
      </Link>
      <OrderItemsSection order={order} />
      <OrderDeliverySection order={order}>
        <p className="break-words">{order.customerEmail}</p>
        {can('customers.view') && (
          <Link to={`/admin/customers?open=${order.customerId}`} className="link">
            View customer
          </Link>
        )}
      </OrderDeliverySection>
      <OrderNotes order={order} />
      <OrderHistorySection history={order.statusHistory} />
    </div>
  );
}

interface AdminOrderPanelProps {
  orderId: string;
  onClose: () => void;
}

export function AdminOrderPanel({ orderId, onClose }: AdminOrderPanelProps) {
  const { data: order, error, refetch } = useAdminOrder(orderId);

  return (
    <SidePanel title={order?.orderNumber ?? 'Order'} onClose={onClose}>
      {order ? (
        <OrderContent order={order} />
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <FormSkeleton label="Loading the order" />
      )}
    </SidePanel>
  );
}
