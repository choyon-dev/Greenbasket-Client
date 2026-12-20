import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useFooterPages } from '@/features/content/footer-pages';
import { useStore } from '@/features/store/use-store';
import { useNavigation } from './navigation';
import { Wordmark } from './wordmark';

const LINK = 'inline-flex min-h-11 min-w-11 items-center hover:underline lg:min-h-8';

function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-1 font-title text-2xl font-black">{title}</h2>
      {children}
    </section>
  );
}

/** Shows only what the store filled in. Nothing here is written in the code. */
export function ShopFooter() {
  const { data: store } = useStore();
  const { data: pages = [] } = useFooterPages();
  const { shopLinks, accountLinks } = useNavigation();
  const contact = store?.contact;
  const hasContact =
    store && [contact?.address, contact?.phone, contact?.email, store.businessHours].some(Boolean);

  return (
    <footer className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
      <div className="mx-auto max-w-[86rem] px-4 sm:px-6">
        <div className="grid gap-8 border-t-3 border-base-content py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr]">
          <div className="flex max-w-sm flex-col gap-3">
            <Wordmark />
            {store?.shortDescription && <p>{store.shortDescription}</p>}
            {store && store.socialLinks.length > 0 && (
              <ul aria-label="Social media" className="flex flex-wrap gap-x-5">
                {store.socialLinks.map(({ label, url }) => (
                  <li key={url}>
                    <a href={url} rel="noreferrer" className={LINK}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <FooterGroup title="Shop">
            <ul>
              {[...shopLinks, ...accountLinks].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className={LINK}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterGroup>
          {pages.length > 0 && (
            <FooterGroup title="Information">
              <ul>
                {pages.map(({ slug, title }) => (
                  <li key={slug}>
                    <Link to={`/pages/${slug}`} className={LINK}>
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterGroup>
          )}
          {hasContact && (
            <FooterGroup title="Contact">
              {contact?.address && <p>{contact.address}</p>}
              {contact?.phone && (
                <p>
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className={LINK}>
                    {contact.phone}
                  </a>
                </p>
              )}
              {contact?.email && (
                <p>
                  <a href={`mailto:${contact.email}`} className={LINK}>
                    {contact.email}
                  </a>
                </p>
              )}
              {store.businessHours && <p className="mt-1">{store.businessHours}</p>}
            </FooterGroup>
          )}
        </div>
      </div>
      {store && (
        <p className="mx-auto max-w-[86rem] px-4 pb-8 text-sm sm:px-6">
          © {new Date().getFullYear()} {store.storeName}
        </p>
      )}
    </footer>
  );
}
