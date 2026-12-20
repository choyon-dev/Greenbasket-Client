import { useStore } from '@/features/store/use-store';

/** The name of the store in the large type of the shop, with the logo when there is one. */
export function Wordmark() {
  const { data: store } = useStore();
  return (
    <span className="inline-flex min-h-11 items-center gap-2 font-title text-3xl leading-none font-black">
      {store?.logoUrl && <img src={store.logoUrl} alt="" className="size-8 object-contain" />}
      {store?.storeName ?? <span className="sr-only">Home</span>}
    </span>
  );
}
