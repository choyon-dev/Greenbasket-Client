import { ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { getProductPath } from '@/features/catalogue/catalogue-api';
import { ProductCard } from '@/features/catalogue/product-card';
import { Price } from '@/features/catalogue/product-facts';
import { ProductPicture } from '@/features/catalogue/product-picture';
import type { Aisle } from '@/features/content/use-home-page';
import { useGround } from '@/layouts/shop/ground';
import { LargeWord } from './large-word';
import { WIDTH } from './section-heading';

/** In the address, so that the way back from a product leads to the same aisle. */
const AISLE_PARAM = 'aisle';

/** The word, the large product in front of it, its price, and the button to add it. */
function Stage({ aisle, roll }: { aisle: Aisle; roll: number }) {
  const { heading, text, star } = aisle;
  return (
    <div
      data-product
      className="relative flex flex-col h-[clamp(19rem,calc(100dvh-18.5rem),30rem)] lg:h-[clamp(25rem,min(60dvh,46vw),42rem)]"
    >
      <div className="absolute inset-x-3 top-2 grid h-[30%] place-items-center sm:h-[45%] lg:inset-x-6 lg:top-0 lg:h-[75%]">
        <LargeWord>{heading}</LargeWord>
      </div>
      <div className="pointer-events-none relative mt-[13%] min-h-0 flex-1 sm:mt-[6%] lg:absolute lg:inset-x-0 lg:top-0 lg:-bottom-2 lg:mt-0">
        <div
          key={star.id}
          className="mx-auto size-full max-w-[76vw] animate-roll-in sm:max-w-[26rem] lg:max-w-[min(36vw,36rem)]"
          style={{ '--roll': roll } as CSSProperties}
        >
          <ProductPicture
            imageUrl={star.images[0]?.url ?? null}
            cutoutUrl={star.cutoutUrl}
            className="mx-auto size-full drop-shadow-[0_2rem_1.75rem_rgb(0_0_0/0.34)]"
            isUrgent
          />
        </div>
      </div>
      <div
        className={`${WIDTH} pointer-events-none relative flex lg:absolute lg:inset-x-0 lg:bottom-0 flex-wrap items-end justify-between gap-x-4 gap-y-2 *:pointer-events-auto`}
      >
        {text && (
          <p className="basis-full leading-snug font-medium lg:max-w-72 lg:basis-auto lg:text-lg">
            {text}
          </p>
        )}
        <div className="flex flex-1 items-end justify-between gap-4 lg:ml-auto lg:flex-none lg:flex-col lg:gap-3">
          <div className="min-w-0 lg:flex lg:flex-col lg:items-end">
            <Price product={star} className="text-5xl lg:text-[clamp(3rem,4.4vw,4.2rem)]" />
            <Link
              to={getProductPath(star.slug)}
              className="inline-block min-h-6 font-semibold underline-offset-4 hover:underline"
            >
              {star.name}, <span className="whitespace-nowrap">{star.unit}</span>
            </Link>
          </div>
          <div className="w-36 shrink-0">
            <QuantityControl product={toCartProduct(star)} tone="aisle" isWide />
          </div>
        </div>
      </div>
    </div>
  );
}

interface AisleTabsProps {
  aisles: Aisle[];
  current: number;
  onChoose: (index: number) => void;
}

function AisleTabs({ aisles, current, onChoose }: AisleTabsProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  // Brings the chosen tab into view, also for a link to an aisle. Only the row moves, not the page.
  useEffect(() => {
    const row = rowRef.current;
    const tab = row?.children[current];
    if (!row || !tab) return;
    const { left, width } = tab.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    row.scrollLeft += left - rowBox.left - (rowBox.width - width) / 2;
  }, [current]);

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label="Choose an aisle"
      className="mt-5 swipe-row scroll-px-4 gap-2 px-4 pb-1 sm:scroll-px-6 sm:px-6 lg:mt-9 xl:mx-auto xl:max-w-[86rem]"
    >
      {aisles.map(({ category }, index) => (
        <button
          key={category.id}
          type="button"
          aria-pressed={index === current}
          className="flex min-h-15 surface-aisle-chip min-w-36 items-center gap-2.5 rounded-box py-1.5 pr-4 pl-2.5 text-left leading-tight font-semibold transition-colors hover:brightness-95 focus-visible:-outline-offset-4 aria-pressed:bg-base-100 aria-pressed:text-base-content aria-pressed:focus-visible:outline-base-content lg:min-h-17 xl:min-w-0 xl:flex-1 xl:gap-2 xl:px-2 xl:text-[0.9rem] 2xl:gap-2.5 2xl:px-2.5 2xl:text-base"
          onClick={() => onChoose(index)}
        >
          <ProductPicture
            imageUrl={null}
            cutoutUrl={category.imageUrl}
            className="size-11 shrink-0 xl:size-9 2xl:size-12"
          />
          {category.name}
        </button>
      ))}
    </div>
  );
}

const getAislePath = (slug: string) => `/shop?category=${slug}`;

/** The other products of the aisle, and the way to all of them. */
function AisleProducts({ aisle }: { aisle: Aisle }) {
  const { category, products } = aisle;
  return (
    <section aria-label={`More from ${category.name}`} className="mt-5 lg:mt-8">
      <ul
        // A new list for every aisle, so that it starts at its first product.
        key={category.id}
        // One row: people swipe it. A wide screen shows five products and the way to the others.
        className="swipe-row scroll-px-4 gap-3 px-4 pt-14 pb-2 sm:scroll-px-6 sm:gap-4 sm:px-6 xl:mx-auto xl:grid xl:max-w-[86rem] xl:grid-cols-6 xl:[&>li:nth-child(n+6):not(:last-child)]:hidden"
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
            to={getAislePath(category.slug)}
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
          to={getAislePath(category.slug)}
          className="flex min-h-13 surface-aisle-chip items-center justify-between rounded-box px-5 text-lg font-semibold focus-visible:-outline-offset-4"
        >
          Shop all {category.name}
          <ArrowRight aria-hidden="true" className="size-6" />
        </Link>
      </div>
    </section>
  );
}

/** The top of the home page: one category at a time, in its own colour. */
export function AisleScreen({ aisles }: { aisles: [Aisle, ...Aisle[]] }) {
  const [params, setParams] = useSearchParams();
  const [roll, setRoll] = useState(1);
  const found = aisles.findIndex(({ category }) => category.slug === params.get(AISLE_PARAM));
  const current = Math.max(0, found);
  const aisle = aisles[current] ?? aisles[0];
  const areaRef = useRef<HTMLDivElement>(null);
  useGround(aisle.category.colour, areaRef);

  function choose(index: number) {
    const slug = aisles[index]?.category.slug;
    if (!slug || index === current) return;
    setRoll(index > current ? 1 : -1);
    setParams(
      (previous) => {
        previous.set(AISLE_PARAM, slug);
        return previous;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  return (
    <div
      ref={areaRef}
      className="overflow-x-clip surface-aisle pb-12 transition-colors duration-500"
    >
      <div aria-live="polite">
        <Stage aisle={aisle} roll={roll} />
      </div>
      <AisleTabs aisles={aisles} current={current} onChoose={choose} />
      <AisleProducts aisle={aisle} />
    </div>
  );
}

export function AisleScreenSkeleton() {
  return (
    <div role="status" aria-label="Loading the home page" className={`${WIDTH} pb-12`}>
      <div className="h-[clamp(19rem,calc(100dvh-18.5rem),30rem)] skeleton rounded-box lg:h-[clamp(25rem,min(60dvh,46vw),42rem)]" />
      <div className="mt-5 h-15 skeleton rounded-box lg:mt-9 lg:h-17" />
      <div className="mt-8 h-72 skeleton rounded-box" />
    </div>
  );
}
