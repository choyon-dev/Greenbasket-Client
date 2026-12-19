import { DataTable, ROW_ACTION_CLASSES, type Column } from '@/components/data-table';
import { formatDateTime, formatTaka } from '@/lib/format';
import { OrderItemsPreview } from './order-items-preview';
import type { AdminOrderSummary } from './order-schemas';
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from './order-status';
import { OrderStatusLabel } from './status-label';

interface OrderTableProps {
  orders: AdminOrderSummary[];
  onOpen: (orderId: string) => void;
  /** Leaves out the payment, so that the table fits into a narrower place. */
  isCompact?: boolean;
}

export function OrderTable({ orders, onOpen, isCompact = false }: OrderTableProps) {
  const renderNumber = (order: AdminOrderSummary) => (
    <div>
      <button
        type="button"
        className={`${ROW_ACTION_CLASSES} whitespace-nowrap tabular-nums`}
        onClick={() => onOpen(order.id)}
      >
        {order.orderNumber}
      </button>
      <p className="text-sm whitespace-nowrap text-base-content/75">
        {formatDateTime(order.createdAt)}
      </p>
    </div>
  );
  const renderItems = (order: AdminOrderSummary) => (
    <OrderItemsPreview items={order.previewItems} productCount={order.productCount} />
  );
  const renderTotal = (order: AdminOrderSummary) => (
    <span className="font-semibold tabular-nums">{formatTaka(order.grandTotal)}</span>
  );

  const paymentColumn: Column<AdminOrderSummary> = {
    title: 'Payment',
    render: (order) => (
      <>
        {PAYMENT_STATUS_LABELS[order.paymentStatus]}
        <p className="text-sm text-base-content/75">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</p>
      </>
    ),
  };

  return (
    <DataTable
      items={orders}
      getKey={(order) => order.id}
      isCompact={isCompact}
      columns={[
        { title: 'Order', render: renderNumber },
        {
          title: 'Customer',
          render: (order) => (
            <>
              {order.customerName}
              <p className="text-sm text-base-content/75">{order.area}</p>
            </>
          ),
        },
        { title: 'Items', render: renderItems },
        ...(isCompact ? [] : [paymentColumn]),
        { title: 'Status', render: (order) => <OrderStatusLabel status={order.status} /> },
        { title: 'Total', align: 'right', render: renderTotal },
      ]}
      renderCard={(order) => (
        <>
          <div className="flex items-start justify-between gap-4">
            {renderNumber(order)}
            {renderTotal(order)}
          </div>
          <p>
            {order.customerName}, {order.area}
          </p>
          <div className="flex items-center justify-between gap-4">
            {renderItems(order)}
            <OrderStatusLabel status={order.status} />
          </div>
        </>
      )}
    />
  );
}
