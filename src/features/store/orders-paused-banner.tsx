import { useStore } from './use-store';

export const DEFAULT_PAUSED_MESSAGE =
  'The shop is not taking orders right now. Please come back later.';

/** Visitors can still browse while the store has paused new orders. */
export function OrdersPausedBanner() {
  const { data: store } = useStore();
  if (!store || store.isAcceptingOrders) return null;

  return (
    <p className="bg-neutral px-4 py-2 text-center text-sm font-medium text-neutral-content">
      {store.pausedMessage ?? DEFAULT_PAUSED_MESSAGE}
    </p>
  );
}
