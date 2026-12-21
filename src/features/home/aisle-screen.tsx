import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { AisleSlides } from '@/features/content/home-content-api';
import type { Aisle } from '@/features/content/use-home-page';
import { useGround } from '@/layouts/shop/ground';
import { prefersReducedMotion } from '@/lib/reduced-motion';
import { AisleProducts } from './aisle-products';
import { AisleStage } from './aisle-stage';
import { AisleTabs } from './aisle-tabs';
import { WIDTH } from './section-heading';
import { SlideSticker } from './slide-sticker';
import { useAutoSlide } from './use-auto-slide';
import { useSlides, type Direction } from './use-slides';

/** In the address, so that the way back from a product leads to the same aisle. */
const AISLE_PARAM = 'aisle';

interface AisleScreenProps {
  aisles: [Aisle, ...Aisle[]];
  slideSettings: AisleSlides;
}

/** The top of the home page: one category at a time, in its own colour. */
export function AisleScreen({ aisles, slideSettings }: AisleScreenProps) {
  const [params, setParams] = useSearchParams();
  const areaRef = useRef<HTMLDivElement>(null);
  const found = aisles.findIndex(({ category }) => category.slug === params.get(AISLE_PARAM));
  const current = Math.max(0, found);
  const aisle = aisles[current] ?? aisles[0];
  const { slides, move } = useSlides(aisles, aisle);
  useGround(aisle.category.colour, areaRef);

  const [canPlay] = useState(() => !prefersReducedMotion());
  const [isStopped, setIsStopped] = useState(false);
  const canSlide = canPlay && slideSettings.isAutomatic && aisles.length > 1;
  const isPlaying = canSlide && !isStopped;

  // The next picture is ready before its slide begins.
  const nextStar = aisles[(current + 1) % aisles.length]?.star;
  const nextPicture = nextStar?.cutoutUrl ?? nextStar?.images[0]?.url;
  useEffect(() => {
    if (nextPicture) new Image().src = nextPicture;
  }, [nextPicture]);

  function show(index: number, direction: Direction) {
    const next = aisles[index]?.category;
    if (!next || index === current) return;
    move(next.id, direction);
    setParams(
      (previous) => {
        previous.set(AISLE_PARAM, next.slug);
        return previous;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  /** After the last aisle comes the first one, still in the same direction. */
  const step = (direction: Direction) =>
    show((current + direction + aisles.length) % aisles.length, direction);

  useAutoSlide({
    isOn: isPlaying,
    seconds: slideSettings.seconds,
    slideId: aisle.category.id,
    areaRef,
    onNext: () => step(1),
    // Who chooses something has found what they want to see.
    onChoose: () => setIsStopped(true),
  });

  return (
    <div
      ref={areaRef}
      className="overflow-x-clip surface-aisle pb-12 transition-colors duration-500"
    >
      {/* Nobody asked for the slides that come on their own, so they are not read aloud. */}
      <div aria-live={isPlaying ? 'off' : 'polite'}>
        <AisleStage
          slides={slides}
          sticker={
            canSlide && (
              <SlideSticker isPlaying={isPlaying} onToggle={() => setIsStopped(isPlaying)} />
            )
          }
          onSwipe={(direction) => {
            setIsStopped(true);
            step(direction);
          }}
        />
      </div>
      <AisleTabs
        aisles={aisles}
        current={current}
        onChoose={(index) => show(index, index > current ? 1 : -1)}
      />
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
