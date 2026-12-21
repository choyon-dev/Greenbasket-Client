import { useStore } from './use-store';

interface PageTitleProps {
  title: string;
  /** For search engines and shared links. */
  description?: string | null;
}

/** Sets the title of the browser tab, for example "Orders | Store name". */
export function PageTitle({ title, description }: PageTitleProps) {
  const { data: store } = useStore();
  return (
    <>
      <title>{store ? `${title} | ${store.storeName}` : title}</title>
      {description && <meta name="description" content={description} />}
    </>
  );
}
