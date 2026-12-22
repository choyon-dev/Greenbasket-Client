import { useEffect } from 'react';
import { useStore } from './use-store';

interface PageTitleProps {
  title: string;
  /** For search engines and shared links. Without it, the description of the store is used. */
  description?: string | null;
}

const DEFAULT_ICON = '/favicon.svg';

/** Changes the tags of index.html, so that each exists once and works before the app loads. */
function setHeadTag(selector: string, attribute: string, value: string): void {
  document.head.querySelector(selector)?.setAttribute(attribute, value);
}

const defaultDescription =
  document.head.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';

/** Sets the browser tab, for example "Orders | Store name", its icon and the page description. */
export function PageTitle({ title, description }: PageTitleProps) {
  const { data: store } = useStore();
  const storeDescription = store?.shortDescription;
  const logoUrl = store?.logoUrl;

  useEffect(() => {
    setHeadTag(
      'meta[name="description"]',
      'content',
      description ?? storeDescription ?? defaultDescription,
    );
  }, [description, storeDescription]);

  useEffect(() => {
    const icon = document.head.querySelector('link[rel="icon"]');
    icon?.setAttribute('href', logoUrl ?? DEFAULT_ICON);
    // The logo can be any image type, so the type of the default icon must not stay.
    if (logoUrl) icon?.removeAttribute('type');
    else icon?.setAttribute('type', 'image/svg+xml');
  }, [logoUrl]);

  return <title>{store ? `${title} | ${store.storeName}` : title}</title>;
}
