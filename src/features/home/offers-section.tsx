import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { getProductPath, useCategories, type Product } from '@/features/catalogue/catalogue-api';
import { OfferEnd, Price } from '@/features/catalogue/product-facts';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { formatTaka } from '@/lib/format';
import { SectionHeading, WIDTH } from './section-heading';

const OFFERS_PATH = '/shop?discounted=true';

/**
 * A phone shows this many offers and a button to the others. The class that hides the rest in
 * `OffersSection` must use the same number.
 */
const OFFERS_ON_A_PHONE = 4;

/** What the offer saves in taka, which says more than a percentage. */
function Saving({ product }: { product: Product }) {
  const saving = product.regularPrice - product.sellingPrice;
  if (saving <= 0) return null;
  return (
    <p className="w-fit rounded-selector bg-error px-2 py-0.5 text-sm font-bold text-error-content">
      Save {formatTaka(saving)}
    </p>
  );
}

function Offer({ product }: { product: Product }) {
  const { data: categories } = useCategories();
  const colour = categories?.find(({ id }) => id === product.categoryId)?.colour;
  const { name, slug, unit, stock, stockStatus } = product;
  return (
    <li
      data-product
      data-aisle={colour}
      // The stripe on the left wears the colour of the aisle of the product.
      className="group relative grid pl-4 before:absolute before:inset-y-3 before:left-0 before:w-1.5 before:rounded-full before:bg-(--aisle-ground,var(--color-base-300)) sm:pl-6 grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-base-300 py-4 transition-colors sm:grid-cols-[8rem_1fr_auto_9rem] sm:gap-x-8 sm:pr-4 sm:py-3 sm:hover:bg-base-200 lg:grid-cols-[10rem_1fr_auto_9.5rem]"
    >
      <ProductPicture
        imageUrl={product.images[0]?.url ?? null}
        cutoutUrl={product.cutoutUrl}
        className="row-span-2 h-20 w-full transition-[scale,rotate] duration-200 group-hover:scale-110 group-hover:-rotate-4 sm:row-span-1 sm:h-28"
      />
      <div className="max-sm:col-span-2">
        <h3 className="font-title text-[clamp(1.9rem,3.8vw,3.4rem)] leading-none font-black break-words">
          <Link to={getProductPath(slug)} className="after:absolute after:inset-0">
            {name}
          </Link>
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <Saving product={product} />
          <p className="text-sm">
            {unit}
            {stockStatus === 'low_stock' && `, only ${stock} left`}
          </p>
          <OfferEnd product={product} />
        </div>
      </div>
      <Price product={product} className="text-3xl sm:text-[clamp(2.2rem,4.4vw,4rem)]" />
      <div className="relative z-10 w-28 sm:w-full">
        <QuantityControl product={toCartProduct(product)} isWide />
      </div>
    </li>
  );
}

/** Products with a lower price at this moment, one large row each. */
export function OffersSection({ heading, items }: { heading: string; items: Product[] }) {
  const hasMoreThanAPhoneShows = items.length > OFFERS_ON_A_PHONE;
  return (
    <section className={WIDTH}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <SectionHeading>{heading}</SectionHeading>
        <Link
          to={OFFERS_PATH}
          className={`min-h-11 items-center gap-2 text-lg font-semibold underline-offset-4 hover:underline ${hasMoreThanAPhoneShows ? 'hidden sm:inline-flex' : 'inline-flex'}`}
        >
          All offers
          <ArrowRight aria-hidden="true" className="size-5" />
        </Link>
      </div>
      {/* The number in the class is OFFERS_ON_A_PHONE + 1. */}
      <ul className="mt-5 border-t-3 border-base-content max-sm:[&>li:nth-child(n+5)]:hidden lg:mt-8">
        {items.map((product) => (
          <Offer key={product.id} product={product} />
        ))}
      </ul>
      {hasMoreThanAPhoneShows && (
        <Link
          to={OFFERS_PATH}
          className="mt-5 flex min-h-13 items-center justify-between rounded-box bg-base-200 px-5 text-lg font-semibold sm:hidden"
        >
          See all offers
          <ArrowRight aria-hidden="true" className="size-6" />
        </Link>
      )}
    </section>
  );
}
