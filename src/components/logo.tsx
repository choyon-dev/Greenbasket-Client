import { ShoppingBasket } from 'lucide-react';

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-display text-xl font-bold">
      <ShoppingBasket aria-hidden="true" className="size-6" />
      GreenBasket
    </span>
  );
}
