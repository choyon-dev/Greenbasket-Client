import { Link } from 'react-router';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { getProductPath, type Product } from '@/features/catalogue/catalogue-api';
import { DiscountLabel, OfferEnd, Price } from '@/features/catalogue/product-facts';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { SectionHeading, WIDTH } from './section-heading';

function Offer({ product }: { product: Product }) {
  const { name, slug, unit, stock, stockStatus } = product;
  return (
    <li
      data-product
      className="group relative grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-b border-base-300 py-4 transition-colors sm:grid-cols-[8rem_1fr_auto_9rem] sm:gap-x-8 sm:px-4 sm:py-3 sm:hover:bg-base-200 lg:grid-cols-[10rem_1fr_auto_9.5rem]"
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
          <DiscountLabel product={product} />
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
  return (
    <section className={WIDTH}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <SectionHeading>{heading}</SectionHeading>
        <Link
          to="/shop?discounted=true"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          All offers
        </Link>
      </div>
      <ul className="mt-5 border-t-3 border-base-content lg:mt-8">
        {items.map((product) => (
          <Offer key={product.id} product={product} />
        ))}
      </ul>
    </section>
  );
}
