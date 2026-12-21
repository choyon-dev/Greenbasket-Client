import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Product } from '@/features/catalogue/catalogue-api';
import { ProductCard } from '@/features/catalogue/product-card';
import { SectionHeading, WIDTH } from './section-heading';

const SHOP_PATH = '/shop';

/**
 * The products that the store chose, or its newest ones, on a grey band. A phone swipes one row;
 * a computer shows four in a row.
 */
export function FeaturedSection({ heading, items }: { heading: string; items: Product[] }) {
  return (
    <section className="bg-base-200 py-12 lg:py-16">
      <div className={`${WIDTH} flex items-end justify-between gap-6`}>
        <SectionHeading>{heading}</SectionHeading>
        <Link
          to={SHOP_PATH}
          className="mb-1 hidden shrink-0 items-center gap-2 text-lg font-semibold underline-offset-4 hover:underline lg:inline-flex"
        >
          See everything
          <ArrowRight aria-hidden="true" className="size-5" />
        </Link>
      </div>
      {/* Free space above the cards, for the pictures that stand out of them. */}
      <ul className="mt-2 swipe-row scroll-px-4 gap-3 px-4 pt-14 pb-2 sm:scroll-px-6 sm:gap-4 sm:px-6 lg:mx-auto lg:mt-4 lg:grid lg:max-w-[86rem] lg:grid-cols-4 lg:gap-x-5 lg:gap-y-18">
        {items.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            surface="white"
            showsCategory
            className="w-48 lg:w-auto"
          />
        ))}
      </ul>
      <div className={`${WIDTH} mt-5 lg:hidden`}>
        <Link
          to={SHOP_PATH}
          className="flex min-h-13 items-center justify-between rounded-box bg-base-100 px-5 text-lg font-semibold"
        >
          See everything
          <ArrowRight aria-hidden="true" className="size-6" />
        </Link>
      </div>
    </section>
  );
}
