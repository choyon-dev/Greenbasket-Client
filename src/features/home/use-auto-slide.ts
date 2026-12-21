import { useEffect, useEffectEvent, useState, type RefObject } from 'react';
import { useCartPanel } from '@/features/cart/use-cart-panel';

/** Marks the button that pauses and plays the slides. Using it is no reason to wait or stop. */
export const SLIDE_TOGGLE = 'data-slide-toggle';
const CONTROL = `button:not([${SLIDE_TOGGLE}])`;
/** What people may want to read or tap in peace. The free ground is no reason to wait. */
const ABOUT_TO_CHOOSE = `${CONTROL}, a, li`;
/** Waits as soon as less of the large product can be seen. */
const VISIBLE_PART = 0.5;

const isInside = ({ target }: Event, selector: string) =>
  target instanceof Element && target.closest(selector) !== null;

interface AutoSlideOptions {
  isOn: boolean;
  seconds: number;
  /** Changes with every slide. Each of them gets the full time. */
  slideId: string;
  /** The coloured part of the page. Its first element is the one with the large product. */
  areaRef: RefObject<HTMLElement | null>;
  onNext: () => void;
  /** Runs when somebody uses a button in this part of the page. */
  onChoose: () => void;
}

/** Calls `onNext` again and again, but waits while somebody is busy or cannot see it. */
export function useAutoSlide({
  isOn,
  seconds,
  slideId,
  areaRef,
  onNext,
  onChoose,
}: AutoSlideOptions): void {
  const { isOpen: isCartOpen } = useCartPanel();
  const [isPointing, setIsPointing] = useState(false);
  const [isUsingKeys, setIsUsingKeys] = useState(false);
  const [isAway, setIsAway] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const next = useEffectEvent(onNext);
  const choose = useEffectEvent(onChoose);

  useEffect(() => {
    const area = areaRef.current;
    const stage = area?.firstElementChild;
    if (!isOn || !area || !stage) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };

    area.addEventListener(
      'pointerover',
      (event) => setIsPointing(event.pointerType === 'mouse' && isInside(event, ABOUT_TO_CHOOSE)),
      options,
    );
    area.addEventListener('pointerleave', () => setIsPointing(false), options);
    area.addEventListener('click', (event) => isInside(event, CONTROL) && choose(), options);

    // A text field, and everything that is reached with the keyboard, also in the header.
    const readFocus = () =>
      setIsUsingKeys(
        document.activeElement?.matches(`:focus-visible:not([${SLIDE_TOGGLE}])`) ?? false,
      );
    document.addEventListener('focusin', readFocus, options);
    document.addEventListener('focusout', () => setIsUsingKeys(false), options);
    document.addEventListener('visibilitychange', () => setIsTabHidden(document.hidden), options);

    const observer = new IntersectionObserver(
      ([entry]) => setIsAway((entry?.intersectionRatio ?? 1) < VISIBLE_PART),
      { threshold: VISIBLE_PART },
    );
    observer.observe(stage);
    return () => {
      controller.abort();
      observer.disconnect();
    };
  }, [isOn, areaRef]);

  const isRunning = isOn && !(isCartOpen || isPointing || isUsingKeys || isAway || isTabHidden);
  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setTimeout(() => next(), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [isRunning, seconds, slideId]);
}
