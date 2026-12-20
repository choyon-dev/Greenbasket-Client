import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import type { Product } from '@/features/catalogue/catalogue-api';
import type { HeroSlide } from '@/features/content/use-home-page';
import { BagStage } from './bag-stage';

/** A shorter movement is a tap or scrolling. */
const SWIPE_PX = 60;

const ARROW =
  'grid size-11 cursor-pointer place-items-center rounded-full border border-white/50 transition-colors hover:bg-white/15';

interface FirstScreenProps {
  slides: HeroSlide[];
  products: Product[];
}

/**
 * The top of the home page. A slide shows its own picture, or the bag when it has none. Slides
 * change only when somebody asks for it.
 */
export function FirstScreen({ slides, products }: FirstScreenProps) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number }>(null);
  const slide = slides[index] ?? slides[0];
  if (!slide) return null;

  const move = (step: number) => setIndex((index + step + slides.length) % slides.length);
  const hasSeveral = slides.length > 1;

  return (
    <section
      aria-label="Welcome"
      className="overflow-hidden surface-leaf bg-[radial-gradient(24rem_26rem_at_50%_60%,var(--color-leaf-light),transparent_70%)] lg:bg-[radial-gradient(60rem_40rem_at_72%_45%,var(--color-leaf-light),transparent_70%)]"
      onTouchStart={({ touches }) => {
        const touch = touches.item(0);
        touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchEnd={({ changedTouches }) => {
        const touch = changedTouches.item(0);
        const start = touchStart.current;
        if (!hasSeveral || !touch || !start) return;
        const x = touch.clientX - start.x;
        const isSideways = Math.abs(x) > Math.abs(touch.clientY - start.y) * 2;
        if (isSideways && Math.abs(x) > SWIPE_PX) move(x > 0 ? -1 : 1);
      }}
    >
      <div className="mx-auto grid max-w-7xl gap-x-6 gap-y-5 px-4 pt-3 pb-8 sm:px-6 lg:min-h-[min(42rem,calc(100dvh-8rem))] lg:grid-cols-[minmax(0,4.6fr)_minmax(0,7.4fr)] lg:items-center lg:pb-24">
        <div
          className="flex flex-col items-start gap-2 lg:gap-6"
          aria-live={hasSeveral ? 'polite' : undefined}
        >
          <h1 className="text-[clamp(1.75rem,7.6vw,4.4rem)] leading-none font-extrabold tracking-tighter lg:text-[clamp(2.6rem,4.6vw,4.4rem)]">
            {slide.heading}
          </h1>
          {slide.text && (
            <p className="max-w-prose leading-snug lg:max-w-sm lg:text-lg">{slide.text}</p>
          )}
        </div>
        <div className="grid lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {slide.imageUrl ? (
            <img
              src={slide.imageUrl}
              alt={slide.imageAlt}
              className="aspect-[4/3] w-full rounded-box object-cover"
            />
          ) : (
            <BagStage products={products} />
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start lg:self-start">
          <Link to={slide.link} className="btn btn-secondary btn-lg">
            {slide.buttonLabel}
          </Link>
          {hasSeveral && (
            <div role="group" aria-label="Slides" className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                className={ARROW}
                onClick={() => move(-1)}
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>
              <p className="min-w-14 text-center tabular-nums">
                {index + 1} of {slides.length}
              </p>
              <button
                type="button"
                aria-label="Next slide"
                className={ARROW}
                onClick={() => move(1)}
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function FirstScreenSkeleton() {
  return (
    <div role="status" aria-label="Loading the home page" className="surface-leaf">
      <div className="mx-auto grid min-h-[38rem] max-w-7xl content-start gap-5 px-4 pt-3 sm:px-6 lg:grid-cols-2 lg:content-center">
        <div className="h-28 skeleton bg-white/15 lg:h-64" />
        <div className="mx-auto aspect-square w-full max-w-md skeleton bg-white/15" />
      </div>
    </div>
  );
}
