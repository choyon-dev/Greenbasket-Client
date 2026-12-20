import type { ReactNode } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import {
  getProductPath,
  useCategories,
  useProducts,
  type Category,
  type Product,
} from '@/features/catalogue/catalogue-api';
import { PRODUCT_GRID, ProductCard, ProductGridSkeleton } from '@/features/catalogue/product-card';
import { ProductPicture } from '@/features/catalogue/product-picture';
import type { HomeSection } from '@/features/content/use-home-page';
import { formatDate, formatTaka } from '@/lib/format';

const WIDTH = 'mx-auto w-full max-w-7xl px-4 sm:px-6';
const PRODUCTS_PER_CATEGORY = 10;

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-[clamp(1.75rem,3vw,2.6rem)] leading-tight font-extrabold tracking-tighter">
      {children}
    </h2>
  );
}

interface SectionProps<Item> {
  heading: string;
  items: Item[];
  /** Directly below the first screen. */
  isFirst: boolean;
}

function CategoriesSection({ heading, items, isFirst }: SectionProps<Category>) {
  return (
    <section className={`${WIDTH} ${isFirst ? 'relative z-10 -mt-5 lg:-mt-16' : ''}`}>
      <div
        className={
          isFirst
            ? 'rounded-box bg-base-100 pt-5 shadow-[0_1.5rem_4rem_-1rem_rgb(10_60_35/0.28)] lg:px-4'
            : ''
        }
      >
        <div className={isFirst ? 'px-4' : ''}>
          <SectionHeading>{heading}</SectionHeading>
        </div>
        <ul className="grid grid-cols-4 gap-x-1 gap-y-4 px-1 py-5 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
          {items.map(({ id, name, slug, imageUrl }) => (
            <li key={id}>
              <Link
                to={`/shop?category=${slug}`}
                className="group flex flex-col items-center gap-2 rounded-box p-1 text-center text-sm leading-tight font-semibold sm:text-base"
              >
                <ProductPicture
                  imageUrl={null}
                  cutoutUrl={imageUrl}
                  className="size-16 transition-transform duration-200 group-hover:-translate-y-1 sm:size-24"
                />
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Offer({ product }: { product: Product }) {
  const { name, slug, unit, sellingPrice, regularPrice, offerUntil, stockStatus, stock } = product;
  return (
    <li data-product className="relative flex w-40 flex-col sm:w-48">
      <ProductPicture
        imageUrl={product.images[0]?.url ?? null}
        cutoutUrl={product.cutoutUrl}
        className="mb-3 size-32 self-center drop-shadow-[0_0.8rem_0.6rem_rgb(110_70_0/0.3)] sm:size-40"
      />
      <h3 className="leading-snug font-semibold">
        <Link to={getProductPath(slug)} className="hover:underline after:absolute after:inset-0">
          {name}
        </Link>
      </h3>
      <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
        <span className="text-3xl font-extrabold tracking-tighter">{formatTaka(sellingPrice)}</span>
        <span className="sr-only">instead of</span>
        <s>{formatTaka(regularPrice)}</s>
      </p>
      <p className="text-sm">
        {unit}
        {stockStatus === 'low_stock' && `, only ${stock} left`}
      </p>
      {offerUntil && <p className="text-sm">Until {formatDate(offerUntil)}</p>}
      <div className="relative z-10 mt-auto pt-3">
        <QuantityControl product={toCartProduct(product)} tone="dark" />
      </div>
    </li>
  );
}

function OffersSection({ heading, items }: SectionProps<Product>) {
  return (
    <section className={`${WIDTH} max-sm:px-0`}>
      <div className="bg-secondary py-8 text-secondary-content sm:rounded-[2.25rem]">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 sm:px-10">
          <SectionHeading>{heading}</SectionHeading>
          <Link
            to="/shop?discounted=true"
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            All offers
          </Link>
        </div>
        <ul
          // Focusable, because people without a touch screen scroll it with the arrow keys.
          tabIndex={0}
          aria-label={heading}
          className="mt-4 swipe-row scroll-px-4 gap-6 px-4 pb-1 sm:scroll-px-10 sm:px-10"
        >
          {items.map((product) => (
            <Offer key={product.id} product={product} />
          ))}
        </ul>
      </div>
    </section>
  );
}

const CHIP =
  'h-11 cursor-pointer rounded-full px-5 font-semibold transition-colors hover:bg-base-200 aria-pressed:bg-primary aria-pressed:text-primary-content';

/** The products that the store chose, or the newest ones of one category. */
function FeaturedSection({ heading, items }: SectionProps<Product>) {
  const { data: categories = [] } = useCategories();
  const [category, setCategory] = useState('');
  const { data, error, isPlaceholderData, refetch } = useProducts(
    { category, limit: PRODUCTS_PER_CATEGORY },
    { enabled: category !== '' },
  );
  const products = category === '' ? items : isPlaceholderData ? undefined : data?.items;

  return (
    <section className={WIDTH}>
      <SectionHeading>{heading}</SectionHeading>
      <div
        role="group"
        aria-label="Show one category"
        className="-mx-4 mt-3 mb-6 swipe-row scroll-px-4 gap-1 px-4 py-1 sm:-mx-6 sm:px-6"
      >
        {[{ slug: '', name: 'Our choice' }, ...categories].map(({ slug, name }) => (
          <button
            key={slug}
            type="button"
            aria-pressed={slug === category}
            className={CHIP}
            onClick={() => setCategory(slug)}
          >
            {name}
          </button>
        ))}
      </div>
      {error && category !== '' ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : !products ? (
        <ProductGridSkeleton count={PRODUCTS_PER_CATEGORY} />
      ) : products.length === 0 ? (
        <p>This category has no products at the moment.</p>
      ) : (
        <ul className={PRODUCT_GRID}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
      <Link
        to={category ? `/shop?category=${category}` : '/shop'}
        className="btn mt-8 btn-outline btn-primary"
      >
        See everything
      </Link>
    </section>
  );
}

interface TextItem {
  title: string;
  text: string;
}

function StepsSection({ heading, items }: SectionProps<TextItem>) {
  return (
    <section className={WIDTH}>
      <SectionHeading>{heading}</SectionHeading>
      <ol className="mt-6 grid gap-6 sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
        {items.map(({ title, text }, index) => (
          <li key={title} className="flex gap-4">
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-xl font-extrabold text-secondary-content"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="text-xl font-bold tracking-tight">{title}</h3>
              <p className="max-w-prose text-base-content/80">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function BenefitsSection({ heading, items }: SectionProps<TextItem>) {
  return (
    <section className="bg-base-200 py-12">
      <div className={WIDTH}>
        <SectionHeading>{heading}</SectionHeading>
        <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))]">
          {items.map(({ title, text }) => (
            <div key={title}>
              <dt className="text-xl font-bold tracking-tight">{title}</dt>
              <dd className="max-w-prose text-base-content/80">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** A new kind of section needs one more line here. */
export function HomeSectionView({ section, isFirst }: { section: HomeSection; isFirst: boolean }) {
  const { heading } = section;
  switch (section.key) {
    case 'categories':
      return <CategoriesSection heading={heading} items={section.items} isFirst={isFirst} />;
    case 'featured':
      return <FeaturedSection heading={heading} items={section.items} isFirst={isFirst} />;
    case 'offers':
      return <OffersSection heading={heading} items={section.items} isFirst={isFirst} />;
    case 'order_steps':
      return <StepsSection heading={heading} items={section.items} isFirst={isFirst} />;
    case 'benefits':
      return <BenefitsSection heading={heading} items={section.items} isFirst={isFirst} />;
    case 'assistant':
      // Follows together with the chat (step S10 of the shop plan).
      return null;
  }
}
