import { Banknote, CreditCard, Gift, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { useStore } from '@/features/store/use-store';
import { formatTaka } from '@/lib/format';

/** What the store promises about delivery and payment, as its settings say. */
export function FooterFacts() {
  const { data: store } = useStore();
  if (!store) return null;
  const { deliveryCharge, freeDeliveryThreshold, isOnlinePaymentEnabled, acceptsCashOnDelivery } =
    store;

  const facts: { icon: ReactNode; text: string }[] = [
    {
      icon: <Truck />,
      text: deliveryCharge > 0 ? `Delivery ${formatTaka(deliveryCharge)}` : 'Free delivery',
    },
    ...(freeDeliveryThreshold && deliveryCharge > 0
      ? [{ icon: <Gift />, text: `Free delivery from ${formatTaka(freeDeliveryThreshold)}` }]
      : []),
    ...(acceptsCashOnDelivery ? [{ icon: <Banknote />, text: 'Cash on delivery' }] : []),
    ...(isOnlinePaymentEnabled ? [{ icon: <CreditCard />, text: 'Card payment' }] : []),
  ];

  return (
    <ul aria-label="Delivery and payment" className="flex flex-wrap gap-2">
      {facts.map(({ icon, text }) => (
        <li
          key={text}
          className="flex min-h-11 items-center gap-2 rounded-full surface-aisle-chip px-4 font-semibold [&_svg]:size-5"
        >
          <span aria-hidden="true">{icon}</span>
          {text}
        </li>
      ))}
    </ul>
  );
}
