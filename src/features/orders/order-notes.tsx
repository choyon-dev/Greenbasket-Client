import { useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { TextareaField } from '@/components/form-fields';
import { useCan } from '@/features/session/permissions';
import { formatDateTime } from '@/lib/format';
import { useAddOrderNote } from './admin-orders-api';
import type { AdminOrderDetails } from './order-schemas';
import { OrderSection } from './order-sections';

/** Messages between staff. Notes stay as they are, so everybody can rely on them. */
export function OrderNotes({ order }: { order: AdminOrderDetails }) {
  const can = useCan();
  const [text, setText] = useState('');
  const addition = useAddOrderNote(order.id, () => setText(''));

  return (
    <OrderSection title="Notes for staff">
      <div className="flex flex-col gap-4">
        {order.notes.length > 0 && (
          <ul className="flex flex-col gap-3">
            {order.notes.map(({ text: note, author, createdAt }) => (
              <li key={createdAt + note} className="rounded-field bg-tint-butter px-4 py-3">
                <p className="break-words whitespace-pre-line">{note}</p>
                <p className="mt-1 text-sm">
                  {author?.name ?? 'Unknown'}, {formatDateTime(createdAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
        {can('orders.note') && (
          <form
            className="flex flex-col items-start gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              addition.mutate(text.trim());
            }}
          >
            <div className="w-full">
              <TextareaField
                label="New note"
                hint="Customers never see notes."
                rows={2}
                maxLength={500}
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
            </div>
            {addition.error && <ErrorNotice error={addition.error} />}
            <button
              type="submit"
              className="btn"
              disabled={addition.isPending || text.trim() === ''}
            >
              {addition.isPending ? 'Saving…' : 'Add note'}
            </button>
          </form>
        )}
      </div>
    </OrderSection>
  );
}
