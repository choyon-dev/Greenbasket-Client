import { Link } from 'react-router';
import { useCategories } from '@/features/catalogue/catalogue-api';
import { getCategoryPath } from '@/features/catalogue/category-tree';
import { useFooterPages } from '@/features/content/footer-pages';
import { LargeWord } from '@/features/home/large-word';
import { useStore } from '@/features/store/use-store';
import { NewsletterForm } from '@/features/newsletter/newsletter-form';
import { FooterFacts } from './footer-facts';
import { FooterGroup } from './footer-group';
import { useNavigation } from './navigation';

const LINK = 'inline-flex min-h-11 items-center underline-offset-4 hover:underline lg:min-h-9';
const LIST = 'flex flex-col';

/** The main categories, each with a dot in its own colour. Their pages lead further in. */
function AisleLinks() {
  const { data: all = [] } = useCategories();
  const categories = all.filter(({ parentId }) => parentId === null);
  if (categories.length === 0) return null;
  return (
    <FooterGroup title="Aisles">
      <ul className={LIST}>
        {categories.map(({ id, name, path, colour }) => (
          <li key={id}>
            <Link to={getCategoryPath(path)} className={`${LINK} gap-2.5`}>
              <span
                aria-hidden="true"
                data-aisle={colour}
                className="size-3 shrink-0 rounded-full bg-(--aisle-ground) ring-2 ring-current/40"
              />
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </FooterGroup>
  );
}

function ContactGroup() {
  const { data: store } = useStore();
  if (!store) return null;
  const { contact, businessHours, socialLinks } = store;
  const hasContact = [contact.address, contact.phone, contact.email, businessHours].some(Boolean);
  if (!hasContact && socialLinks.length === 0) return null;

  return (
    <FooterGroup title="Contact" isAlwaysOpen>
      <div className="flex flex-col gap-1">
        {contact.address && <p>{contact.address}</p>}
        {contact.phone && (
          <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className={LINK}>
            {contact.phone}
          </a>
        )}
        {contact.email && (
          <a href={`mailto:${contact.email}`} className={`${LINK} break-all`}>
            {contact.email}
          </a>
        )}
        {businessHours && <p>{businessHours}</p>}
      </div>
      {socialLinks.length > 0 && (
        <ul aria-label="Social media" className="mt-3 flex flex-wrap gap-2">
          {socialLinks.map(({ label, url }) => (
            <li key={url}>
              <a
                href={url}
                rel="noreferrer"
                className="inline-flex min-h-11 items-center rounded-full surface-aisle-chip px-4 font-semibold hover:brightness-95"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </FooterGroup>
  );
}

/**
 * In the brand colour of the store. Shows only what the store filled in: nothing here is written in
 * the code. Rules: docs/07-design-system.md
 */
export function ShopFooter() {
  const { data: store } = useStore();
  const { data: pages = [] } = useFooterPages();
  const { shopLinks, accountLinks } = useNavigation();

  return (
    <footer
      data-aisle={store?.brandColour}
      className="mt-8 rounded-t-[2.5rem] surface-aisle pb-[calc(4rem+env(safe-area-inset-bottom))] lg:mt-12 lg:rounded-t-[3.5rem] lg:pb-0"
    >
      <div className="mx-auto flex max-w-[86rem] flex-col gap-8 px-4 pt-10 sm:px-6 lg:gap-12 lg:pt-14">
        <FooterFacts />
        <NewsletterForm tone="dark" />
        <div className="grid border-t border-current/20 pt-2 lg:grid-cols-4 lg:gap-8 lg:pt-10">
          <div className="lg:order-last">
            <ContactGroup />
          </div>
          <AisleLinks />
          <FooterGroup title="Shop">
            <ul className={LIST}>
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
              <ul className={LIST}>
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
        </div>
        {store && (
          <div className="flex flex-col gap-4 pb-8 lg:flex-row lg:pb-12 lg:items-end lg:justify-between lg:gap-12">
            {/* The name is as large as this box allows: the width of a phone, or its height. */}
            <div className="flex h-[clamp(4.5rem,19vw,20rem)] min-w-0 items-end lg:flex-1">
              <LargeWord as="p">{store.storeName}</LargeWord>
            </div>
            <div className="flex flex-col gap-3 lg:w-80 lg:shrink-0 lg:pb-2">
              {store.logoUrl && (
                <img src={store.logoUrl} alt="" className="size-10 object-contain" />
              )}
              {store.shortDescription && (
                <p className="max-w-md text-lg leading-snug font-medium">
                  {store.shortDescription}
                </p>
              )}
              <p className="text-sm">
                © {new Date().getFullYear()} {store.storeName}
              </p>
            </div>
          </div>
        )}
      </div>
    </footer>
  );
}
