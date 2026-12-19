import type { ReactNode } from 'react';
import { ProductThumbnail } from '@/components/product-thumbnail';
import { formatDateTime, formatTaka } from '@/lib/format';
import type { OrderDetails } from './order-schemas';
import { ORDER_STATUS_LABELS, type OrderStatus } from './order-status';

export function OrderSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-base-300 pt-5">
      <h3 className="mb-3 font-semibold">{title}</h3>
      {children}
    </section>
  );
}

interface AmountRowProps {
  label: string;
  amount: number;
  isTotal?: boolean;
}

function AmountRow({ label, amount, isTotal = false }: AmountRowProps) {
  return (
    <div className={`flex justify-between ${isTotal ? 'text-lg font-semibold' : ''}`}>
      <dt>{label}</dt>
      <dd>{formatTaka(amount)}</dd>
    </div>
  );
}

/** Names, prices and units are the ones from the time of the order. */
export function OrderItemsSection({ order }: { order: OrderDetails }) {
  return (
    <OrderSection title="Items">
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
      <dl className="mt-4 flex flex-col gap-1.5 tabular-nums">
        <AmountRow label="Items" amount={order.itemsSubtotal} />
        {order.discount > 0 && (
          <AmountRow
            label={order.couponCode ? `Discount (${order.couponCode})` : 'Discount'}
            amount={-order.discount}
          />
        )}
        <AmountRow label="Delivery" amount={order.deliveryCharge} />
        <AmountRow isTotal label="Total" amount={order.grandTotal} />
      </dl>
      {order.productSavings > 0 && (
        <p className="mt-2 text-sm">
          Offers saved {formatTaka(order.productSavings)} on the regular prices.
        </p>
      )}
    </OrderSection>
  );
}

export function OrderDeliverySection({
  order,
  children,
}: {
  order: OrderDetails;
  children?: ReactNode;
}) {
  const { delivery } = order;
  return (
    <OrderSection title="Delivery">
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
        {children}
      </address>
      {delivery.note && (
        <p className="mt-3 rounded-field bg-base-200 px-4 py-3">Note: {delivery.note}</p>
      )}
    </OrderSection>
  );
}

interface HistoryEntry {
  status: OrderStatus;
  changedAt: string;
  reason: string | null;
  changedBy?: { name: string; role: 'customer' | 'admin' } | null;
}

function getAuthor({ changedBy }: HistoryEntry): string | null {
  if (changedBy === undefined) return null;
  if (changedBy === null) return 'Automatically';
  return changedBy.role === 'customer' ? `${changedBy.name} (customer)` : changedBy.name;
}

/** Shows who made each change, where the server tells it. */
export function OrderHistorySection({ history }: { history: HistoryEntry[] }) {
  return (
    <OrderSection title="History">
      <ol className="flex flex-col gap-3">
        {history.map((entry) => {
          const author = getAuthor(entry);
          return (
            <li key={entry.changedAt + entry.status}>
              <p className="flex justify-between gap-4">
                <span className="font-medium">{ORDER_STATUS_LABELS[entry.status]}</span>
                <time dateTime={entry.changedAt} className="text-sm text-base-content/75">
                  {formatDateTime(entry.changedAt)}
                </time>
              </p>
              {author && <p className="text-sm text-base-content/75">{author}</p>}
              {entry.reason && <p className="text-sm">{entry.reason}</p>}
            </li>
          );
        })}
      </ol>
    </OrderSection>
  );
}
