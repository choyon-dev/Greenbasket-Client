import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { getCategoryPath } from '@/features/catalogue/category-tree';
import { ProductCard } from '@/features/catalogue/product-card';
import type { Aisle } from '@/features/content/use-home-page';

/** The other products of the aisle, and the way to all of them. */
export function AisleProducts({ aisle }: { aisle: Aisle }) {
  const { category, products } = aisle;
  return (
    <section aria-label={`More from ${category.name}`} className="mt-5 lg:mt-8">
      <ul
        // A new list for every aisle, so that it starts at its first product.
        key={category.id}
        // One row: people swipe it. A wide screen shows five products and the way to the others.
        className="swipe-row transition-opacity duration-500 starting:opacity-0 scroll-px-4 gap-3 px-4 pt-14 pb-2 sm:scroll-px-6 sm:gap-4 sm:px-6 xl:mx-auto xl:grid xl:max-w-[86rem] xl:grid-cols-6 xl:[&>li:nth-child(n+6):not(:last-child)]:hidden"
      >
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            surface="white"
            headingLevel="h2"
            className="w-44 xl:w-auto"
          />
        ))}
        <li className="max-xl:hidden">
          <Link
            to={getCategoryPath(category.path)}
            className="flex h-full min-h-40 surface-aisle-chip flex-col justify-between gap-4 rounded-box p-4 focus-visible:-outline-offset-4"
          >
            <span className="font-title text-3xl leading-none font-black">
              Shop all {category.name}
            </span>
            <ArrowRight aria-hidden="true" className="size-8" />
          </Link>
        </li>
      </ul>
      <div className="mt-5 px-4 sm:px-6 xl:hidden">
        <Link
          to={getCategoryPath(category.path)}
          className="flex min-h-13 surface-aisle-chip items-center justify-between rounded-box px-5 text-lg font-semibold focus-visible:-outline-offset-4"
        >
          Shop all {category.name}
          <ArrowRight aria-hidden="true" className="size-6" />
        </Link>
      </div>
    </section>
  );
}
