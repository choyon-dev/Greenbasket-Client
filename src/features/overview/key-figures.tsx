import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { formatNumber, formatTaka } from '@/lib/format';
import type { AdminSummary } from './overview-api';

interface FigureProps {
  label: string;
  value: string;
  tint: string;
  children: ReactNode;
}

function Figure({ label, value, tint, children }: FigureProps) {
  return (
    <div className={`flex flex-col gap-1 rounded-box p-4 sm:p-5 ${tint}`}>
      <dt className="font-medium">{label}</dt>
      <dd className="text-2xl font-semibold tabular-nums sm:text-3xl">{value}</dd>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

/** Figures of the whole store since it opened. */
export function KeyFigures({ summary }: { summary: AdminSummary }) {
  const { sales, customers, activeProducts, categories, lowStockProducts } = summary;

  return (
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
      <Figure label="Cash received" value={formatTaka(sales.collectedCod)} tint="bg-tint-butter">
        Recorded for delivered orders
      </Figure>
      <Figure label="Online payments" value={formatTaka(sales.onlineRevenue)} tint="bg-tint-mint">
        {sales.refundsDue > 0 ? (
          <Link to="/admin/payments?refundStatus=required" className="link font-medium">
            {formatTaka(sales.refundsDue)} to refund
          </Link>
        ) : (
          'No refunds due'
        )}
      </Figure>
      <Figure label="Customers" value={formatNumber(customers)} tint="bg-tint-plum">
        With an account
      </Figure>
      <Figure label="Products on sale" value={formatNumber(activeProducts)} tint="bg-tint-peach">
        {lowStockProducts > 0 ? (
          <Link to="/admin/products?stockStatus=needs_restock" className="link font-medium">
            {formatNumber(lowStockProducts)} low or out of stock
          </Link>
        ) : (
          'All in stock'
        )}
      </Figure>
      <Figure label="Categories" value={formatNumber(categories)} tint="bg-tint-sky">
        <Link to="/admin/categories" className="link font-medium">
          Manage categories
        </Link>
      </Figure>
    </dl>
  );
}
