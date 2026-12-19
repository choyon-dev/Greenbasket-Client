import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormFooter } from '@/components/form-footer';
import { FormField } from '@/components/form-fields';
import { SidePanel } from '@/components/side-panel';
import { formatTaka } from '@/lib/format';
import { useRecordRefund, type AdminPayment } from './payments-api';

const refundSchema = z.object({
  reference: z.string().trim().min(3, 'Enter the number of the refund.').max(100),
});

interface RefundPanelProps {
  payment: AdminPayment;
  onClose: () => void;
}

/** Records a refund that was already made at the payment provider. */
export function RefundPanel({ payment, onClose }: RefundPanelProps) {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(refundSchema),
    defaultValues: { reference: '' },
  });
  const refund = useRecordRefund(payment.id, onClose);

  return (
    <SidePanel title="Record refund" onClose={onClose}>
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => void handleSubmit((values) => refund.mutate(values))(event)}
      >
        <p>
          First send {formatTaka(payment.amount)} back in the account of the payment provider. This
          form only records it and moves no money.
        </p>
        <dl className="flex flex-col gap-2 rounded-box bg-base-200 p-4">
          <div>
            <dt className="text-sm">Transaction</dt>
            <dd className="break-all">{payment.transactionId}</dd>
          </div>
          {payment.providerReference && (
            <div>
              <dt className="text-sm">Reference of the provider</dt>
              <dd className="break-all">{payment.providerReference}</dd>
            </div>
          )}
        </dl>
        <FormField
          label="Refund number"
          hint="The number that the provider shows for the refund."
          error={formState.errors.reference?.message}
          {...register('reference')}
        />
        <FormFooter
          submitLabel="Record refund"
          pendingLabel="Saving…"
          isPending={refund.isPending}
          error={refund.error}
        />
      </form>
    </SidePanel>
  );
}
