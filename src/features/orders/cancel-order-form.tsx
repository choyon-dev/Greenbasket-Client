import { useState } from 'react';
import { TextareaField } from '@/components/form-fields';

const MIN_REASON_LENGTH = 3;

interface CancelOrderFormProps {
  isReasonRequired?: boolean;
  /** Says what happens after the cancellation. */
  note: string;
  isPending: boolean;
  onCancelOrder: (reason: string) => void;
  onKeep: () => void;
}

export function CancelOrderForm({
  isReasonRequired = false,
  note,
  isPending,
  onCancelOrder,
  onKeep,
}: CancelOrderFormProps) {
  const [text, setText] = useState('');
  const reason = text.trim();
  const isReasonValid = reason.length >= MIN_REASON_LENGTH || (!isReasonRequired && reason === '');

  return (
    <form
      className="flex flex-col gap-4 rounded-box bg-tint-peach p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onCancelOrder(reason);
      }}
    >
      <TextareaField
        label={isReasonRequired ? 'Why is this order cancelled?' : 'Why do you cancel? (optional)'}
        hint={note}
        rows={2}
        maxLength={300}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-error" disabled={isPending || !isReasonValid}>
          {isPending ? 'Cancelling…' : 'Cancel order'}
        </button>
        <button type="button" className="btn" onClick={onKeep}>
          Keep order
        </button>
      </div>
    </form>
  );
}
