import { useLayoutEffect, useRef, type ElementType } from 'react';

const TEST_SIZE_PX = 100;
/** Capital letters are lower than their font size, so the font may be higher than its box. */
const LETTER_RATIO = 1.08;

interface LargeWordProps {
  children: string;
  /** The heading of an aisle by default. */
  as?: ElementType;
  className?: string;
}

/** A word as large as its box allows. A long word becomes smaller. */
export function LargeWord({
  children,
  as: Tag = 'h1',
  className = 'text-(--aisle-word)',
}: LargeWordProps) {
  const ref = useRef<HTMLElement>(null);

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
    // The word changes its size when its font arrives, also when that happened before this page.
    observer.observe(word);
    void document.fonts.ready.then(fit);
    // The word has another width as soon as its font has arrived.
    document.fonts.addEventListener('loadingdone', fit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', fit);
    };
  }, [children]);

  return (
    <Tag
      ref={ref}
      className={`w-max font-title leading-[0.8] font-black whitespace-nowrap uppercase select-none ${className}`}
    >
      {children}
    </Tag>
  );
}
