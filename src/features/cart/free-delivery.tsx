import { useStore } from '@/features/store/use-store';
import { formatTaka } from '@/lib/format';

/** How far the cart is from free delivery, or nothing when the store does not offer it. */
export function useFreeDelivery(subtotal: number): { text: string; progress: number } | null {
  const { data: store } = useStore();
  const threshold = store?.freeDeliveryThreshold;
  if (!threshold) return null;
  const missing = Math.max(0, threshold - subtotal);
  return {
    text: missing > 0 ? `${formatTaka(missing)} more for free delivery` : 'Delivery is free',
    progress: Math.min(1, subtotal / threshold),
  };
}

/** Decoration. The sentence next to it says the same. */
export function ProgressBar({ progress, className }: { progress: number; className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block h-2 overflow-hidden rounded-full bg-current/20 ${className}`}
    >
      <span
        className="block h-full origin-left rounded-full bg-current transition-transform duration-300"
        style={{ scale: `${progress} 1` }}
      />
    </span>
  );
}

/** What is missing for the smallest order of the store, or null when nothing is. */
export function useMinimumOrder(subtotal: number): string | null {
  const { data: store } = useStore();
  const minimum = store?.minimumOrderAmount;
  if (!minimum || subtotal >= minimum) return null;
  return `The smallest order is ${formatTaka(minimum)}. Add ${formatTaka(minimum - subtotal)} more.`;
}
