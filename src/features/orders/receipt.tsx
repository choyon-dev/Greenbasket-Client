import { Printer } from 'lucide-react';
import { Link } from 'react-router';
import { PageTitle } from '@/features/store/page-title';
import { useStore } from '@/features/store/use-store';
import { formatDate, formatTaka } from '@/lib/format';
import type { OrderDetails } from './order-schemas';
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from './order-status';

interface ReceiptProps {
  order: OrderDetails;
  /** Where the link next to the print button leads. */
  backTo: string;
}

/** A page for printing or saving as PDF. It shows the prices from the time of the order. */
export function Receipt({ order, backTo }: ReceiptProps) {
  const { data: store } = useStore();
  const { delivery } = order;
  const contact = [store?.contact.address, store?.contact.phone, store?.contact.email].filter(
    Boolean,
  );
  const totals = [
    { label: 'Items', amount: order.itemsSubtotal },
    ...(order.discount > 0
      ? [
          {
            label: order.couponCode ? `Discount (${order.couponCode})` : 'Discount',
            amount: -order.discount,
          },
        ]
      : []),
    { label: 'Delivery', amount: order.deliveryCharge },
  ];

  return (
    <div className="min-h-dvh bg-base-200 text-base-content print:bg-base-100">
      <PageTitle title={`Receipt ${order.orderNumber}`} />
      <nav
        aria-label="Receipt"
        className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-4 print:hidden"
      >
        <Link to={backTo} className="link">
          Back to the order
        </Link>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer aria-hidden="true" className="size-5" />
          Print or save as PDF
        </button>
      </nav>
      <main className="mx-auto flex max-w-3xl flex-col gap-8 bg-base-100 p-6 sm:p-10 print:p-0">
        <header className="flex flex-wrap justify-between gap-6">
          <div>
            <h1 className="text-2xl font-semibold">Order receipt</h1>
            <p>{order.orderNumber}</p>
            <p>{formatDate(order.createdAt)}</p>
          </div>
          <address className="not-italic">
            <p className="font-semibold">{store?.storeName}</p>
            {contact.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </address>
        </header>

        <section>
          <h2 className="mb-1 font-semibold">Delivery address</h2>
          <p>{delivery.name}</p>
          <p>{delivery.phone}</p>
          <p>
            {delivery.addressLine}, {delivery.area}, {delivery.city}
          </p>
        </section>

        <table className="w-full text-left tabular-nums">
          <thead className="border-b border-base-content">
            <tr>
              <th scope="col" className="py-2">
                Product
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                Price
              </th>
              <th scope="col" className="px-3 py-2 text-right">
                Quantity
              </th>
              <th scope="col" className="py-2 text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.productId} className="break-inside-avoid border-b border-base-300">
                <td className="py-2">
                  {item.name}
                  <span className="block text-sm">{item.unit}</span>
                </td>
                <td className="px-3 py-2 text-right">{formatTaka(item.unitPrice)}</td>
                <td className="px-3 py-2 text-right">{item.quantity}</td>
                <td className="py-2 text-right">{formatTaka(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto flex w-full max-w-64 flex-col gap-1.5 tabular-nums">
          {totals.map(({ label, amount }) => (
            <div key={label} className="flex justify-between gap-4">
              <dt>{label}</dt>
              <dd>{formatTaka(amount)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-base-content pt-2 text-lg font-semibold">
            <dt>Total</dt>
            <dd>{formatTaka(order.grandTotal)}</dd>
          </div>
        </dl>

        <p>
          {PAYMENT_METHOD_LABELS[order.paymentMethod]}:{' '}
          {PAYMENT_STATUS_LABELS[order.paymentStatus].toLowerCase()}
          {order.status === 'cancelled' && '. This order was cancelled.'}
        </p>
      </main>
    </div>
  );
}
