import { ChevronRight } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';
import { Link } from 'react-router';
import type { AisleColour } from '@/features/catalogue/aisle-colour';
import { LargeWord } from '@/features/home/large-word';

export interface Crumb {
  label: string;
  to: string;
}

interface ShopBandProps {
  ref: RefObject<HTMLDivElement | null>;
  /** The name of the open category, or of the shop. */
  title: string;
  /** Without a colour the band is white. */
  colour?: AisleColour;
  /** The way back, without the page itself. */
  crumbs: Crumb[];
  headline?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  /** Notes about the address, such as a search. */
  children?: ReactNode;
}

/**
 * The top of the shop and of each category page, as the aisles of the home page: the name as a large
 * word on the left, the feature picture on the right. Everything in it comes from the dashboard.
 */
export function ShopBand({
  ref,
  title,
  colour,
  crumbs,
  headline,
  description,
  imageUrl,
  children,
}: ShopBandProps) {
  return (
    <div
      ref={ref}
      data-aisle={colour}
      className={`pt-2 pb-10 lg:pb-14 ${colour ? 'surface-aisle' : ''}`}
    >
      <div className="mx-auto w-full max-w-[86rem] px-4 sm:px-6">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-x-1 text-sm">
            {crumbs.map(({ label, to }) => (
              <li key={to} className="flex items-center gap-1">
                <Link
                  to={to}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
                <ChevronRight aria-hidden="true" className="size-4" />
              </li>
            ))}
            <li aria-current="page" className="font-semibold">
              {title}
            </li>
          </ol>
        </nav>
        <div
          className={`mt-2 grid items-center gap-6 ${imageUrl ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-12' : ''}`}
        >
          <div className="min-w-0">
            {/* The name is as large as this box allows. */}
            <div className="flex h-[clamp(3.5rem,14vw,10rem)] min-w-0 items-end">
              <LargeWord className="text-(--aisle-word,currentColor)">{title}</LargeWord>
            </div>
            {headline && (
              <p className="mt-4 max-w-2xl font-title text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.05] font-black">
                {headline}
              </p>
            )}
            {description && <p className="mt-3 max-w-prose text-lg">{description}</p>}
            {children}
          </div>
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              className="h-[clamp(11rem,30dvh,20rem)] w-full rounded-box object-contain drop-shadow-[0_1.25rem_1rem_rgb(0_0_0/0.22)] lg:h-[clamp(16rem,42dvh,28rem)]"
            />
          )}
        </div>
      </div>
    </div>
  );
}
