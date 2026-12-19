import { useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { CancelOrderForm } from './cancel-order-form';
import { useOrderAction } from './admin-orders-api';
import type { AdminOrderDetails } from './order-schemas';
import { NEXT_STATUS_ACTIONS } from './order-status';

/** Shows the actions that the server allows in the current state of the order. */
export function AdminOrderActions({ order }: { order: AdminOrderDetails }) {
  const action = useOrderAction(order.id);
  const [isCancelling, setIsCancelling] = useState(false);
  const { nextStatus, canCancel, canCollectCash } = order.actions;
  const isWaitingForPayment = canCancel && !nextStatus;

  return (
    <div className="flex flex-col gap-3">
      {action.error && <ErrorNotice error={action.error} />}
      {isWaitingForPayment && (
        <p className="rounded-field bg-tint-butter px-4 py-3">
          The customer has not paid yet. The order can be confirmed after the payment.
        </p>
      )}
      {isCancelling && canCancel ? (
        <CancelOrderForm
          isReasonRequired
          note="The customer sees this reason. The items go back to stock."
          isPending={action.isPending}
          onCancelOrder={(reason) => action.mutate({ type: 'cancel', reason })}
          onKeep={() => setIsCancelling(false)}
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          {nextStatus && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={action.isPending}
              onClick={() => action.mutate({ type: 'advance', status: nextStatus })}
            >
              {action.isPending ? 'Saving…' : NEXT_STATUS_ACTIONS[nextStatus]}
            </button>
          )}
          {canCollectCash && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={action.isPending}
              onClick={() => action.mutate({ type: 'collect-cash' })}
            >
              {action.isPending ? 'Saving…' : 'Record cash received'}
            </button>
          )}
          {canCancel && (
            <button type="button" className="btn" onClick={() => setIsCancelling(true)}>
              Cancel order
            </button>
          )}
        </div>
      )}
    </div>
  );
}
