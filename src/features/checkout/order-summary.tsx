import type { ReactNode } from 'react';
import { formatTaka } from '@/lib/format';
import type { Quote } from './checkout-api';

function Row({
  term,
  children,
  isTotal = false,
}: {
  term: string;
  children: ReactNode;
  isTotal?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 ${isTotal ? 'border-t border-base-300 pt-3 text-xl font-bold' : ''}`}
    >
      <dt>{term}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  );
}

interface OrderSummaryProps {
  quote: Quote;
  /** True while a new quote loads, for example after a coupon. */
  isUpdating: boolean;
  /** The button that places the order, and what it says below. */
  children: ReactNode;
}

/** Every amount as the server worked it out. Nothing is added up in the browser. */
export function OrderSummary({ quote, isUpdating, children }: OrderSummaryProps) {
  return (
    <section
      aria-labelledby="summary-heading"
      aria-busy={isUpdating}
      className="flex flex-col gap-4 rounded-box bg-base-200 p-5 lg:p-6"
    >
      <h2 id="summary-heading" className="text-2xl font-bold">
        Your order
      </h2>
      <ul aria-label="Products" className="flex flex-col gap-2 border-b border-base-300 pb-4">
        {quote.items.map(({ productId, name, unit, quantity, lineTotal }) => (
          <li key={productId} className="flex justify-between gap-4">
            <span className="min-w-0">
              <span className="tabular-nums">{quantity} × </span>
              {name}
              <span className="text-sm text-base-content/75">, {unit}</span>
            </span>
            <span className="tabular-nums">{formatTaka(lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl
        aria-live="polite"
        className={`flex flex-col gap-2 transition-opacity ${isUpdating ? 'opacity-60' : ''}`}
      >
        <Row term="Products">{formatTaka(quote.itemsSubtotal)}</Row>
        {quote.productSavings > 0 && (
          <Row term="Offers save you">{formatTaka(quote.productSavings)}</Row>
        )}
        {quote.couponCode && (
          <Row term={`Coupon ${quote.couponCode}`}>−{formatTaka(quote.discount)}</Row>
        )}
        <Row term="Delivery">
          {quote.deliveryCharge === 0 ? 'Free' : formatTaka(quote.deliveryCharge)}
        </Row>
        <Row term="Total" isTotal>
          {formatTaka(quote.grandTotal)}
        </Row>
      </dl>
      {children}
    </section>
  );
}
