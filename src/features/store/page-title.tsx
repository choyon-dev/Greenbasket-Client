import { useStore } from './use-store';

/** Sets the title of the browser tab, for example "Orders | Store name". */
export function PageTitle({ title }: { title: string }) {
  const { data: store } = useStore();
  return <title>{store ? `${title} | ${store.storeName}` : title}</title>;
}
