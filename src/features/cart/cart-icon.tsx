import { ShoppingBag } from 'lucide-react';

/** A bag with the number of items. The button around it says the number in words. */
export function CartIcon({ count }: { count: number }) {
  return (
    <span className="relative">
      <ShoppingBag aria-hidden="true" className="size-6" />
      {count > 0 && (
        <span
          // A new element for every number, so that the change is animated.
          key={count}
          className="absolute -top-2 left-3.5 grid h-5 min-w-5 animate-bump place-items-center rounded-full bg-base-content px-1 text-xs font-bold text-base-100 tabular-nums"
        >
          {count}
        </span>
      )}
    </span>
  );
}
