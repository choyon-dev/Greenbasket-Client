import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { toCartProduct } from '@/features/cart/cart';
import { QuantityControl } from '@/features/cart/quantity-control';
import { getProductPath } from '@/features/catalogue/catalogue-api';
import { Price } from '@/features/catalogue/product-facts';
import { ProductPicture } from '@/features/catalogue/product-picture';
import { LargeWord } from './large-word';
import { WIDTH } from './section-heading';
import type { Direction, Slide } from './use-slides';

/** The word, the large product in front of it, its price, and the button to add it. */
function Stage({ aisle, motion, side }: Slide) {
  const { category, heading, text, star } = aisle;
  const isLeaving = motion === 'out';
  return (
    <div
      data-product
      data-aisle={category.colour}
      data-slide={motion}
      inert={isLeaving}
      aria-hidden={isLeaving || undefined}
      className="relative col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col text-(--aisle-ink)"
      style={{ '--side': side } as CSSProperties}
    >
      <div className="absolute inset-x-3 top-2 slide-word grid h-[30%] place-items-center sm:h-[45%] lg:inset-x-6 lg:top-0 lg:h-[75%]">
        <LargeWord>{heading}</LargeWord>
      </div>
      <div className="pointer-events-none relative mt-[13%] min-h-0 flex-1 sm:mt-[6%] lg:absolute lg:inset-x-0 lg:top-0 lg:-bottom-2 lg:mt-0">
        <div className="mx-auto slide-product size-full max-w-[76vw] sm:max-w-[26rem] lg:max-w-[min(36vw,36rem)]">
          <ProductPicture
            imageUrl={star.images[0]?.url ?? null}
            cutoutUrl={star.cutoutUrl}
            className="mx-auto size-full drop-shadow-[0_2rem_1.75rem_rgb(0_0_0/0.34)]"
            isUrgent
          />
        </div>
      </div>
      <div
        className={`${WIDTH} pointer-events-none relative flex slide-facts flex-wrap items-end justify-between gap-x-4 gap-y-2 *:pointer-events-auto lg:absolute lg:inset-x-0 lg:bottom-0`}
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

const MIN_SWIPE_PX = 48;

/** A finger that moves mostly sideways changes the aisle. Up and down still scrolls the page. */
function SwipeArea({
  onSwipe,
  children,
}: {
  onSwipe: (direction: Direction) => void;
  children: ReactNode;
}) {
  const startRef = useRef<{ x: number; y: number }>(undefined);

  function finish({ clientX, clientY }: PointerEvent) {
    const start = startRef.current;
    startRef.current = undefined;
    if (!start) return;
    const x = clientX - start.x;
    if (Math.abs(x) < MIN_SWIPE_PX || Math.abs(x) < Math.abs(clientY - start.y) * 1.5) return;
    onSwipe(x < 0 ? 1 : -1);
  }

  return (
    <div
      className="relative grid h-[clamp(19rem,calc(100dvh-18.5rem),30rem)] touch-pan-y grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] lg:h-[clamp(25rem,min(60dvh,46vw),42rem)]"
      onPointerDown={({ pointerType, isPrimary, clientX, clientY }) => {
        startRef.current =
          isPrimary && pointerType !== 'mouse' ? { x: clientX, y: clientY } : undefined;
      }}
      onPointerUp={finish}
      onPointerCancel={() => {
        startRef.current = undefined;
      }}
    >
      {children}
    </div>
  );
}

interface AisleStageProps {
  /** The aisle that is open, and those that still move out of the way. */
  slides: Slide[];
  onSwipe: (direction: Direction) => void;
  /** Lies on top of the slides and stays where it is while they move. */
  sticker?: ReactNode;
}

/** All slides lie in the same place, so one can leave while the other arrives. */
export function AisleStage({ slides, onSwipe, sticker }: AisleStageProps) {
  return (
    <SwipeArea onSwipe={onSwipe}>
      {slides.map((slide) => (
        <Stage key={slide.aisle.category.id} {...slide} />
      ))}
      {sticker}
    </SwipeArea>
  );
}
