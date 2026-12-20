import { ShoppingBasket } from 'lucide-react';
import { useStore } from '@/features/store/use-store';

/** The logo and name from the store settings. */
export function Logo() {
  const { data: store } = useStore();
  return (
    <span className="inline-flex min-h-11 items-center gap-2 text-xl font-bold">
      {store?.logoUrl ? (
        <img src={store.logoUrl} alt="" className="size-7 rounded object-contain" />
      ) : (
        <ShoppingBasket aria-hidden="true" className="size-6" />
      )}
      {store?.storeName ?? <span className="sr-only">Home</span>}
    </span>
  );
}
