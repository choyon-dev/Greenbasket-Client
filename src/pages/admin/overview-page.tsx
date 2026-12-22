import { Link, useNavigate, useSearchParams } from 'react-router';
import { Card } from '@/components/card';
import { ErrorNotice } from '@/components/error-notice';

import { SetupChecklist } from '@/features/integrations/setup-checklist';
import { OrderTable } from '@/features/orders/order-table';
import { OrderStatusTiles } from '@/features/orders/order-status-tiles';
import { KeyFigures } from '@/features/overview/key-figures';
import { NextOrderPanel } from '@/features/overview/next-order-panel';
import {
  SALES_RANGES,
  useAdminSummary,
  type AdminSummary,
  type SalesRange,
} from '@/features/overview/overview-api';
import { SalesPanel } from '@/features/overview/sales-panel';
import { SegmentedControl } from '@/components/segmented-control';
import { TopProducts } from '@/features/overview/top-products';
import { useCan } from '@/features/session/permissions';
import { useCurrentUser } from '@/features/session/use-current-user';
import { PageTitle } from '@/features/store/page-title';
import { getDhakaHour } from '@/lib/format';

const RANGE_OPTIONS = Object.entries(SALES_RANGES).map(([value, { label }]) => ({
  value: value as SalesRange,
  label,
}));

function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
}

function SummarySections({ summary }: { summary: AdminSummary }) {
  const navigate = useNavigate();
  return (
    <>
      <KeyFigures summary={summary} />
      <OrderStatusTiles counts={summary.orders} />
      <div className="grid items-start gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <Card
            title="Recent orders"
            action={
              <Link to="/admin/orders" className="link">
                View all orders
              </Link>
            }
          >
            {summary.recentOrders.length === 0 ? (
              <p className="text-base-content/75">No orders yet. The first one appears here.</p>
            ) : (
              <OrderTable
                isCompact
                orders={summary.recentOrders}
                onOpen={(id) => void navigate(`/admin/orders?open=${id}`)}
              />
            )}
          </Card>
        </div>
        <TopProducts products={summary.topProducts} />
      </div>
    </>
  );
}

function SummarySkeleton() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Loading the overview</span>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="h-32 skeleton" />
        ))}
      </div>
      <div className="h-20 skeleton" />
      <div className="h-72 skeleton" />
    </div>
  );
}

export function OverviewPage() {
  const { data: user } = useCurrentUser();
  const can = useCan();
  const { data: summary, error, refetch } = useAdminSummary();
  const [searchParams, setSearchParams] = useSearchParams();

  const rangeParam = searchParams.get('range') ?? '';
  const range: SalesRange = rangeParam in SALES_RANGES ? (rangeParam as SalesRange) : 'month';

  return (
    <>
      <PageTitle title="Overview" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-figure text-4xl sm:text-5xl">
          {getGreeting(getDhakaHour(new Date()))}
          {user && `, ${user.name.split(' ')[0]}`}
        </h1>
        <SegmentedControl
          label="Sales period"
          options={RANGE_OPTIONS}
          value={range}
          onChange={(value) => setSearchParams({ range: value }, { replace: true })}
        />
      </div>

      {can('integrations.edit') && <SetupChecklist />}

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <SalesPanel range={range} />
        </div>
        {summary ? (
          <NextOrderPanel queue={summary.queue} />
        ) : (
          !error && <div className="min-h-64 skeleton rounded-3xl" />
        )}
      </div>

      {summary ? (
        <SummarySections summary={summary} />
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <SummarySkeleton />
      )}
    </>
  );
}
