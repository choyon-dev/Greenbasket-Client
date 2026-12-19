import { useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { useOrderAction } from './admin-orders-api';
import type { AdminOrderDetails } from './order-schemas';
import { NEXT_STEPS } from './order-status';

const MIN_REASON_LENGTH = 3;

function CancelForm({
  isPending,
  onCancelOrder,
  onKeep,
}: {
  isPending: boolean;
  onCancelOrder: (reason: string) => void;
  onKeep: () => void;
}) {
  const [reason, setReason] = useState('');

  return (
    <form
      className="flex flex-col gap-3 rounded-box bg-tint-peach p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onCancelOrder(reason.trim());
      }}
    >
      <label htmlFor="cancel-reason" className="font-medium">
        Why is this order cancelled?
      </label>
      <textarea
        id="cancel-reason"
        rows={2}
        maxLength={300}
        className="textarea w-full"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
      />
      <p className="text-sm">The customer sees this reason. The items go back to stock.</p>
      <div className="flex gap-2">
        <button
          type="submit"
          className="btn btn-error"
          disabled={isPending || reason.trim().length < MIN_REASON_LENGTH}
        >
          {isPending ? 'Cancelling…' : 'Cancel order'}
        </button>
        <button type="button" className="btn" onClick={onKeep}>
          Keep order
        </button>
      </div>
    </form>
  );
}

/** Offers only what is possible in the current state of the order. */
export function AdminOrderActions({ order }: { order: AdminOrderDetails }) {
  const action = useOrderAction(order.id);
  const [isCancelling, setIsCancelling] = useState(false);

  const isFinal = order.status === 'delivered' || order.status === 'cancelled';
  const isWaitingForPayment =
    order.paymentMethod === 'sslcommerz' && order.paymentStatus !== 'paid';
  const nextStep = isWaitingForPayment ? undefined : NEXT_STEPS[order.status];
  const canCollectCash =
    order.paymentMethod === 'cod' &&
    order.status === 'delivered' &&
    order.paymentStatus === 'unpaid';

  return (
    <div className="flex flex-col gap-3">
      {action.error && <ErrorNotice error={action.error} />}
      {isWaitingForPayment && !isFinal && (
        <p className="rounded-field bg-tint-butter px-4 py-3">
          The customer has not paid yet. The order can be confirmed after the payment.
        </p>
      )}
      {isCancelling && !isFinal ? (
        <CancelForm
          isPending={action.isPending}
          onCancelOrder={(reason) => action.mutate({ type: 'cancel', reason })}
          onKeep={() => setIsCancelling(false)}
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          {nextStep && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={action.isPending}
              onClick={() => action.mutate({ type: 'advance', status: nextStep.status })}
            >
              {action.isPending ? 'Saving…' : nextStep.action}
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
          {!isFinal && (
            <button type="button" className="btn" onClick={() => setIsCancelling(true)}>
              Cancel order
            </button>
          )}
        </div>
      )}
    </div>
  );
}
