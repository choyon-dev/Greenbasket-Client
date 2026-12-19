import { Link } from 'react-router';
import { DataTable, ROW_ACTION_CLASSES } from '@/components/data-table';
import { OrderItemsPreview } from '@/features/orders/order-items-preview';
import type { OrderSummary } from '@/features/orders/order-schemas';
import { PAYMENT_STATUS_LABELS } from '@/features/orders/order-status';
import { OrderStatusLabel } from '@/features/orders/status-label';
import { formatDateTime, formatTaka } from '@/lib/format';

export function MyOrderTable({ orders }: { orders: OrderSummary[] }) {
  const renderNumber = (order: OrderSummary) => (
    <div>
      <Link
        to={`/account/orders/${order.id}`}
        className={`${ROW_ACTION_CLASSES} whitespace-nowrap tabular-nums`}
      >
        {order.orderNumber}
      </Link>
      <p className="text-sm text-base-content/75">{formatDateTime(order.createdAt)}</p>
    </div>
  );
  const renderItems = (order: OrderSummary) => (
    <OrderItemsPreview items={order.previewItems} productCount={order.productCount} />
  );
  const renderTotal = (order: OrderSummary) => (
    <span className="font-semibold tabular-nums">{formatTaka(order.grandTotal)}</span>
  );

  return (
    <DataTable
      isCompact
      items={orders}
      getKey={({ id }) => id}
      columns={[
        { title: 'Order', render: renderNumber },
        { title: 'Items', render: renderItems },
        { title: 'Payment', render: (order) => PAYMENT_STATUS_LABELS[order.paymentStatus] },
        { title: 'Status', render: (order) => <OrderStatusLabel status={order.status} /> },
        { title: 'Total', align: 'right', render: renderTotal },
      ]}
      renderCard={(order) => (
        <>
          <div className="flex items-start justify-between gap-4">
            {renderNumber(order)}
            {renderTotal(order)}
          </div>
          <div className="flex items-center justify-between gap-4">
            {renderItems(order)}
            <OrderStatusLabel status={order.status} />
          </div>
        </>
      )}
    />
  );
}
