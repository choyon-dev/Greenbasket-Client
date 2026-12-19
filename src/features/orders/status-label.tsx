import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type OrderStatus,
  type PaymentStatus,
} from './order-status';

const ORDER_TINTS: Record<OrderStatus, string> = {
  pending: 'bg-tint-butter',
  confirmed: 'bg-tint-sky',
  processing: 'bg-tint-sky',
  ready_for_delivery: 'bg-tint-plum',
  out_for_delivery: 'bg-tint-plum',
  delivered: 'bg-tint-mint',
  cancelled: 'bg-tint-peach',
};

const PAYMENT_TINTS: Record<PaymentStatus, string> = {
  unpaid: 'bg-base-200',
  pending: 'bg-tint-butter',
  paid: 'bg-tint-mint',
  failed: 'bg-tint-peach',
  refunded: 'bg-tint-plum',
};

const LABEL_CLASSES = 'inline-block rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap';

export function OrderStatusLabel({ status }: { status: OrderStatus }) {
  return (
    <span className={`${LABEL_CLASSES} ${ORDER_TINTS[status]}`}>{ORDER_STATUS_LABELS[status]}</span>
  );
}

export function PaymentStatusLabel({ status }: { status: PaymentStatus }) {
  return (
    <span className={`${LABEL_CLASSES} ${PAYMENT_TINTS[status]}`}>
      {PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}
