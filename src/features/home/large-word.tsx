import { useLayoutEffect, useRef } from 'react';

const TEST_SIZE_PX = 100;
/** Capital letters are lower than their font size, so the font may be higher than its box. */
const LETTER_RATIO = 1.08;

/** The heading of an aisle, as large as its box allows. A long word becomes smaller. */
export function LargeWord({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const word = ref.current;
    const box = word?.parentElement;
    if (!word || !box) return;

    const fit = () => {
      word.style.fontSize = `${TEST_SIZE_PX}px`;
      const widthAtTestSize = word.offsetWidth;
      if (widthAtTestSize === 0) return;
      const byWidth = (box.clientWidth / widthAtTestSize) * TEST_SIZE_PX;
      word.style.fontSize = `${Math.min(byWidth, box.clientHeight * LETTER_RATIO)}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    // The word has another width as soon as its font has arrived.
    document.fonts.addEventListener('loadingdone', fit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', fit);
    };
  }, [children]);

  return (
    <h1
      ref={ref}
      className="w-max font-title leading-[0.8] font-black whitespace-nowrap text-(--aisle-word) uppercase select-none"
    >
      {children}
    </h1>
  );
}
