import { ConfirmDialog } from '@/components/confirm-dialog';
import { formatTaka } from '@/lib/format';
import { useRefund, type AdminPayment } from './payments-api';

interface RefundDialogProps {
  payment: AdminPayment;
  onClose: () => void;
}

export function RefundDialog({ payment, onClose }: RefundDialogProps) {
  const refund = useRefund(payment.id, onClose);
  return (
    <ConfirmDialog
      title={`Send ${formatTaka(payment.amount)} back?`}
      confirmLabel="Refund payment"
      pendingLabel="Refunding…"
      isPending={refund.isPending}
      error={refund.error}
      onConfirm={() => refund.mutate(undefined)}
      onClose={onClose}
    >
      <p>The customer gets the money back on the card that was used. This cannot be undone.</p>
    </ConfirmDialog>
  );
}
