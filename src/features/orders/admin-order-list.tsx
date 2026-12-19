import { formatDateTime, formatTaka } from '@/lib/format';
import { OrderItemsPreview } from './order-items-preview';
import type { AdminOrderSummary } from './order-schemas';
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from './order-status';
import { OrderStatusLabel } from './status-label';

interface AdminOrderListProps {
  orders: AdminOrderSummary[];
  onOpen: (orderId: string) => void;
  /** Leaves out the payment, so that the table fits into a narrower place. */
  isCompact?: boolean;
}

/** The order number is the button, and its click area covers the whole row. */
function OpenButton({ order, onOpen }: { order: AdminOrderSummary; onOpen: (id: string) => void }) {
  return (
    <button
      type="button"
      className="font-semibold whitespace-nowrap tabular-nums after:absolute after:inset-0"
      onClick={() => onOpen(order.id)}
    >
      {order.orderNumber}
    </button>
  );
}

/** A table where there is room for it, and a list of cards otherwise. */
export function AdminOrderList({ orders, onOpen, isCompact = false }: AdminOrderListProps) {
  const columns = ['Order', 'Customer', 'Items', ...(isCompact ? [] : ['Payment']), 'Status'];

  return (
    <div className="@container">
      {/* An arbitrary property, because `table` is also the name of a DaisyUI component. */}
      <table
        className={`hidden w-full text-left ${isCompact ? '@2xl:[display:table]' : '@3xl:[display:table]'}`}
      >
        <thead className="border-b border-base-300 text-sm">
          <tr>
            {columns.map((title) => (
              <th key={title} scope="col" className="px-3 pb-3 font-medium first:pl-0">
                {title}
              </th>
            ))}
            <th scope="col" className="pb-3 pl-3 text-right font-medium">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr
              key={order.id}
              className="relative border-b border-base-300 last:border-0 hover:bg-base-200/60"
            >
              <td className="py-3 pr-3">
                <OpenButton order={order} onOpen={onOpen} />
                <p className="text-sm whitespace-nowrap text-base-content/75">
                  {formatDateTime(order.createdAt)}
                </p>
              </td>
              <td className="px-3 py-3">
                {order.customerName}
                <p className="text-sm text-base-content/75">{order.area}</p>
              </td>
              <td className="px-3 py-3">
                <OrderItemsPreview items={order.previewItems} productCount={order.productCount} />
              </td>
              {!isCompact && (
                <td className="px-3 py-3">
                  {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                  <p className="text-sm text-base-content/75">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </p>
                </td>
              )}
              <td className="px-3 py-3">
                <OrderStatusLabel status={order.status} />
              </td>
              <td className="py-3 pl-3 text-right font-semibold tabular-nums">
                {formatTaka(order.grandTotal)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className={`flex flex-col ${isCompact ? '@2xl:hidden' : '@3xl:hidden'}`}>
        {orders.map((order) => (
          <li
            key={order.id}
            className="relative flex flex-col gap-3 border-b border-base-300 py-4 first:pt-0 last:border-0 last:pb-0"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <OpenButton order={order} onOpen={onOpen} />
                <p className="text-sm text-base-content/75">{formatDateTime(order.createdAt)}</p>
              </div>
              <p className="font-semibold tabular-nums">{formatTaka(order.grandTotal)}</p>
            </div>
            <p>
              {order.customerName}, {order.area}
            </p>
            <div className="flex items-center justify-between gap-4">
              <OrderItemsPreview items={order.previewItems} productCount={order.productCount} />
              <OrderStatusLabel status={order.status} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
