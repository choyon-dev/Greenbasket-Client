import { Link } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { useOrderAction } from '@/features/orders/admin-orders-api';
import { OrderItemsPreview } from '@/features/orders/order-items-preview';
import type { AdminOrderSummary } from '@/features/orders/order-schemas';
import { NEXT_STATUS_ACTIONS, ORDER_STATUS_LABELS } from '@/features/orders/order-status';
import { formatCount, formatDateTime, formatTaka } from '@/lib/format';
import type { AdminSummary } from './overview-api';

function NextOrder({ order, waitingCount }: { order: AdminOrderSummary; waitingCount: number }) {
  const action = useOrderAction(order.id);
  const { nextStatus } = order.actions;

  return (
    <>
      <p className="mt-3 font-figure text-3xl whitespace-nowrap">{order.orderNumber}</p>
      <p className="mt-2">
        {order.customerName}, {order.area}
      </p>
      <p>
        Ordered {formatDateTime(order.createdAt)}. Now{' '}
        {ORDER_STATUS_LABELS[order.status].toLowerCase()}.
      </p>

      <div className="mt-6 mb-6 flex flex-wrap items-center justify-between gap-3">
        <OrderItemsPreview
          items={order.previewItems}
          productCount={order.productCount}
          ringClass="ring-primary"
        />
        <p className="text-xl font-semibold tabular-nums">{formatTaka(order.grandTotal)}</p>
      </div>

      {action.error && (
        <div className="mb-4 text-base-content">
          <ErrorNotice error={action.error} />
        </div>
      )}
      <div className="mt-auto flex flex-wrap gap-2">
        {nextStatus && (
          <button
            type="button"
            className="btn border-0 bg-neutral-content text-neutral focus-visible:outline-leaf"
            disabled={action.isPending}
            onClick={() => action.mutate({ type: 'advance', status: nextStatus })}
          >
            {action.isPending ? 'Saving…' : NEXT_STATUS_ACTIONS[nextStatus]}
          </button>
        )}
        <Link
          to={`/admin/orders?open=${order.id}`}
          className="btn border-white/40 bg-transparent text-primary-content hover:bg-white/10 focus-visible:outline-leaf"
        >
          View order
        </Link>
      </div>
      {waitingCount > 1 && (
        <p className="mt-4 text-sm">{formatCount(waitingCount - 1, 'more order')} waiting</p>
      )}
    </>
  );
}

/** The order that has waited longest for the store, so that none is forgotten. */
export function NextOrderPanel({ queue }: { queue: AdminSummary['queue'] }) {
  return (
    <section
      aria-labelledby="next-order-title"
      className="flex flex-col rounded-3xl bg-primary p-5 text-primary-content sm:p-7"
    >
      <h2 id="next-order-title" className="text-lg font-semibold">
        Next order
      </h2>
      {queue.next ? (
        // The key resets an error message when the next order takes its place.
        <NextOrder key={queue.next.id} order={queue.next} waitingCount={queue.count} />
      ) : (
        <div className="my-auto py-10">
          <p className="font-figure text-4xl">All done</p>
          <p className="mt-2">No order is waiting for you. New orders appear here.</p>
        </div>
      )}
    </section>
  );
}
