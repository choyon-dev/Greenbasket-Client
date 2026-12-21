import { ShoppingBag } from 'lucide-react';

/** A bag with the number of items. `CartCountWords` follows it, for screen readers. */
export function CartIcon({ count }: { count: number }) {
  return (
    <span className="relative">
      <ShoppingBag aria-hidden="true" className="size-6" />
      {count > 0 && (
        <span
          // A new element for every number, so that the change is animated.
          key={count}
          className="absolute -top-2 left-3.5 grid h-5 min-w-5 animate-bump place-items-center rounded-full bg-error px-1 text-xs font-bold text-error-content tabular-nums"
        >
          {count}
        </span>
      )}
    </span>
  );
}

/**
 * Hidden words after the visible number, so that the button is read as "2 items" and its name
 * contains what people see. Without items there is no number to see, so the words say it. Put a
 * space before and after it, between the elements: a space inside a hidden span gets lost.
 */
export function CartCountWords({ count }: { count: number }) {
  return (
    <span className="sr-only">
      {count === 0 ? '0 items,' : `${count === 1 ? 'item' : 'items'},`}
    </span>
  );
}
