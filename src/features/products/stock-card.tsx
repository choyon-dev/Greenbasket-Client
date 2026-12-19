import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { Card } from '@/components/card';
import { DataList } from '@/components/data-list';
import { FormFooter } from '@/components/form-footer';
import { FormField } from '@/components/form-fields';
import { useCan } from '@/features/session/permissions';
import { formatDateTime, formatNumber } from '@/lib/format';
import { StockLabel } from './product-labels';
import {
  useAdjustStock,
  useStockHistory,
  type AdminProduct,
  type StockMovement,
} from './products-api';

const adjustmentSchema = z.object({
  change: z
    .string()
    .trim()
    .regex(/^[+-]?\d{1,6}$/, 'Enter a number such as 10 or -3.')
    .transform(Number)
    .refine((change) => change !== 0, 'Enter a number other than zero.'),
  note: z.string().trim().min(3, 'Say why the stock changes.').max(200),
});

const REASONS: Record<StockMovement['reason'], string> = {
  initial: 'First stock',
  adjustment: 'Changed by hand',
  order: 'Order',
  cancellation: 'Cancelled order',
};

function Movement({ movement }: { movement: StockMovement }) {
  const can = useCan();
  const { change, stockAfter, reason, note, orderId, createdAt } = movement;
  return (
    <li className="flex items-start justify-between gap-4 border-b border-base-300 py-3 first:pt-0 last:border-0">
      <div>
        <p className="font-medium">
          {orderId && can('orders.view') ? (
            <Link to={`/admin/orders?open=${orderId}`} className="link">
              {REASONS[reason]}
            </Link>
          ) : (
            REASONS[reason]
          )}
        </p>
        {note && <p>{note}</p>}
        <p className="text-sm text-base-content/75">{formatDateTime(createdAt)}</p>
      </div>
      <p className="text-right tabular-nums">
        <span className="font-semibold">
          {change > 0 && '+'}
          {formatNumber(change)}
        </span>
        <span className="block text-sm text-base-content/75">{formatNumber(stockAfter)} left</span>
      </p>
    </li>
  );
}

/** Stock never changes without a record of what happened and why. */
export function StockCard({ product }: { product: AdminProduct }) {
  const can = useCan();
  const [page, setPage] = useState(1);
  const history = useStockHistory(product.id, page);
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: { change: '', note: '' },
  });
  const adjustment = useAdjustStock(product.id, () => {
    reset();
    setPage(1);
  });

  return (
    <Card title="Stock" action={<StockLabel status={product.stockStatus} />}>
      <p className="mb-5 text-3xl font-semibold tabular-nums">{formatNumber(product.stock)}</p>
      {can('stock.edit') && (
        <form
          noValidate
          className="mb-6 flex flex-col gap-4"
          onSubmit={(event) => void handleSubmit((values) => adjustment.mutate(values))(event)}
        >
          <FormField
            label="Add or remove"
            hint="For example 10 for a delivery, or -3 for damaged goods."
            error={formState.errors.change?.message}
            {...register('change')}
          />
          <FormField label="Reason" error={formState.errors.note?.message} {...register('note')} />
          <FormFooter
            submitLabel="Change stock"
            pendingLabel="Saving…"
            isPending={adjustment.isPending}
            error={adjustment.error}
            successMessage={adjustment.isSuccess && !formState.isDirty && 'Stock changed'}
          />
        </form>
      )}

      <h3 className="mb-3 font-semibold">History</h3>
      <DataList
        query={history}
        name="stock history"
        empty={{ title: 'No changes yet', description: 'Every change of the stock appears here.' }}
        onPageChange={setPage}
      >
        {(movements) => (
          <ul>
            {movements.map((movement) => (
              <Movement key={movement.id} movement={movement} />
            ))}
          </ul>
        )}
      </DataList>
    </Card>
  );
}
