import { useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { formatCount, formatTakaAmount } from '@/lib/format';
import { useSales, type SalesRange } from './overview-api';
import { describeChange } from './sales-change';
import { SalesChart, type SalesMeasure } from './sales-chart';
import { SegmentedControl } from '@/components/segmented-control';

const MEASURES: { value: SalesMeasure; label: string }[] = [
  { value: 'grossOrderValue', label: 'Order value' },
  { value: 'collected', label: 'Money received' },
];

/** Order value and received money are never mixed, because cash arrives only after delivery. */
export function SalesPanel({ range }: { range: SalesRange }) {
  const [measure, setMeasure] = useState<SalesMeasure>('grossOrderValue');
  const { data: sales, error, refetch, isPlaceholderData } = useSales(range);
  const label = MEASURES.find(({ value }) => value === measure)?.label ?? '';

  return (
    <section aria-labelledby="sales-title" className="panel-leaves rounded-3xl p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="sales-title" className="text-lg font-semibold">
          Sales
        </h2>
        <SegmentedControl
          label="Show"
          options={MEASURES}
          value={measure}
          onChange={setMeasure}
          isOnPanel
        />
      </div>

      {sales ? (
        <div className={isPlaceholderData ? 'opacity-60' : undefined}>
          <p className="mt-3 text-5xl sm:text-6xl">
            <span className="mr-1 text-[0.7em]">৳</span>
            <span className="font-figure">{formatTakaAmount(sales.totals[measure])}</span>
          </p>
          <p className="mt-2 mb-5">
            {measure === 'grossOrderValue' && `${formatCount(sales.totals.orderCount, 'order')}. `}
            {describeChange(sales.totals[measure], sales.previousTotals[measure]) ??
              'Nothing in the period before to compare with'}
          </p>
          <SalesChart periods={sales.periods} measure={measure} label={label} />
        </div>
      ) : error ? (
        <div className="mt-5 text-base-content">
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        </div>
      ) : (
        <div role="status" className="mt-5 flex flex-col gap-4">
          <span className="sr-only">Loading sales</span>
          <div className="h-14 w-56 animate-pulse rounded-field bg-white/15" />
          <div className="h-64 animate-pulse rounded-box bg-white/10" />
        </div>
      )}
    </section>
  );
}
