import { Link } from 'react-router';
import { formatNumber } from '@/lib/format';
import type { OrderCounts } from './order-schemas';
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from './order-status';

interface OrderStatusTilesProps {
  counts: OrderCounts;
  /** The status that the list shows now. Empty for all orders. */
  current?: string;
  /** The list that a tile opens. */
  listPath?: string;
}

/** Counts per status. Each one opens the list of those orders. */
export function OrderStatusTiles({
  counts,
  current,
  listPath = '/admin/orders',
}: OrderStatusTilesProps) {
  const tiles = [
    { value: '', label: 'All orders', count: counts.total },
    ...ORDER_STATUSES.map((status) => ({
      value: status,
      label: ORDER_STATUS_LABELS[status],
      count: counts.byStatus[status],
    })),
  ];

  return (
    <nav aria-label="Orders by status" className="@container">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-box bg-base-300 @xl:grid-cols-4 @5xl:grid-cols-8">
        {tiles.map(({ value, label, count }) => (
          <li key={label}>
            <Link
              to={value ? `${listPath}?status=${value}` : listPath}
              aria-current={current === value ? 'true' : undefined}
              className="flex h-full flex-col gap-1 bg-base-100 p-3 transition-colors hover:bg-tint-mint focus-visible:-outline-offset-2 aria-[current]:bg-primary aria-[current]:text-primary-content"
            >
              <span className="text-sm">{label}</span>
              <span className="text-2xl font-semibold tabular-nums">{formatNumber(count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
