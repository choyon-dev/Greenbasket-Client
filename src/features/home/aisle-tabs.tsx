import { useEffect, useRef } from 'react';
import { ProductPicture } from '@/features/catalogue/product-picture';
import type { Aisle } from '@/features/content/use-home-page';

interface AisleTabsProps {
  aisles: Aisle[];
  current: number;
  onChoose: (index: number) => void;
}

export function AisleTabs({ aisles, current, onChoose }: AisleTabsProps) {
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
      className="mt-5 swipe-row scroll-px-4 gap-2 px-4 pb-1 motion-safe:scroll-smooth sm:scroll-px-6 sm:px-6 lg:mt-9 xl:mx-auto xl:max-w-[86rem]"
    >
      {aisles.map(({ category }, index) => (
        <button
          key={category.id}
          type="button"
          aria-pressed={index === current}
          className="flex min-h-15 surface-aisle-chip min-w-36 items-center gap-2.5 rounded-box py-1.5 pr-4 pl-2.5 text-left leading-tight font-semibold transition-colors duration-500 hover:brightness-95 focus-visible:-outline-offset-4 aria-pressed:bg-base-100 aria-pressed:text-base-content aria-pressed:focus-visible:outline-base-content lg:min-h-17 xl:min-w-0 xl:flex-1 xl:gap-2 xl:px-2 xl:text-[0.9rem] 2xl:gap-2.5 2xl:px-2.5 2xl:text-base"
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
