import type { ReactNode } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { ProductThumbnail } from '@/components/product-thumbnail';
import { SidePanel } from '@/components/side-panel';
import { formatDateTime, formatTaka } from '@/lib/format';
import { AdminOrderActions } from './admin-order-actions';
import { useAdminOrder } from './admin-orders-api';
import type { AdminOrderDetails } from './order-schemas';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from './order-status';
import { OrderStatusLabel, PaymentStatusLabel } from './status-label';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-base-300 pt-5">
      <h3 className="mb-3 font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Totals({ order }: { order: AdminOrderDetails }) {
  const rows = [
    { label: 'Items', amount: order.itemsSubtotal },
    ...(order.discount > 0 ? [{ label: 'Discount', amount: -order.discount }] : []),
    { label: 'Delivery', amount: order.deliveryCharge },
  ];
  return (
    <dl className="mt-4 flex flex-col gap-1.5 tabular-nums">
      {rows.map(({ label, amount }) => (
        <div key={label} className="flex justify-between">
          <dt>{label}</dt>
          <dd>{formatTaka(amount)}</dd>
        </div>
      ))}
      <div className="flex justify-between text-lg font-semibold">
        <dt>Total</dt>
        <dd>{formatTaka(order.grandTotal)}</dd>
      </div>
    </dl>
  );
}

function OrderContent({ order }: { order: AdminOrderDetails }) {
  const { delivery } = order;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <OrderStatusLabel status={order.status} />
        <PaymentStatusLabel status={order.paymentStatus} />
        <span>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
      </div>

      {order.payments.some(({ refundStatus }) => refundStatus === 'required') && (
        <p className="rounded-field bg-tint-peach px-4 py-3">
          A refund is due for this order. Record it under Payments after you have sent the money.
        </p>
      )}
      {order.payments.some(({ isHighRisk }) => isHighRisk) && order.status === 'pending' && (
        <p className="rounded-field bg-tint-butter px-4 py-3">
          The payment provider marked this payment as risky. Contact the customer before you confirm
          it.
        </p>
      )}

      <AdminOrderActions order={order} />

      <Section title="Items">
        <ul className="flex flex-col gap-3">
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center gap-3">
              <ProductThumbnail name={item.name} imageUrl={item.imageUrl} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.name}</p>
                <p className="text-sm text-base-content/75 tabular-nums">
                  {item.quantity} × {item.unit} at {formatTaka(item.unitPrice)}
                </p>
              </div>
              <p className="tabular-nums">{formatTaka(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <Totals order={order} />
      </Section>

      <Section title="Delivery">
        <address className="not-italic">
          <p>{delivery.name}</p>
          <p>
            <a href={`tel:${delivery.phone}`} className="link">
              {delivery.phone}
            </a>
          </p>
          <p>
            {delivery.addressLine}, {delivery.area}, {delivery.city}
          </p>
          <p className="break-words">{order.customerEmail}</p>
        </address>
        {delivery.note && (
          <p className="mt-3 rounded-field bg-base-200 px-4 py-3">Note: {delivery.note}</p>
        )}
      </Section>

      <Section title="History">
        <ol className="flex flex-col gap-3">
          {order.statusHistory.map(({ status, changedAt, reason }) => (
            <li key={changedAt + status}>
              <p className="flex justify-between gap-4">
                <span className="font-medium">{ORDER_STATUS_LABELS[status]}</span>
                <time dateTime={changedAt} className="text-sm text-base-content/75">
                  {formatDateTime(changedAt)}
                </time>
              </p>
              {reason && <p className="text-sm">{reason}</p>}
            </li>
          ))}
        </ol>
      </Section>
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
        <div role="status" className="flex flex-col gap-4">
          <span className="sr-only">Loading the order</span>
          <div className="h-8 w-1/2 skeleton" />
          <div className="h-40 skeleton" />
          <div className="h-24 skeleton" />
        </div>
      )}
    </SidePanel>
  );
}
