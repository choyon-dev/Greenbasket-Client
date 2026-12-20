import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { Ground } from './ground';
import { AT_THE_TOP, moveHeader, TOP_PX, type HeaderPosition } from './header-position';

/** The line on the screen whose background gives the header its colour. */
const COLOUR_LINE_PX = 40;
const PEEK_MS = 2_500;

/** Follows the page while it scrolls. `peek` shows a hidden header for a moment. */
export function useHeaderView(
  headerRef: RefObject<HTMLElement | null>,
  area: Ground['area'] | undefined,
) {
  const positionRef = useRef<HeaderPosition>(AT_THE_TOP);
  const peekTimerRef = useRef<number>(undefined);
  const [isSlim, setIsSlim] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isOnGround, setIsOnGround] = useState(true);

  const show = useCallback((position: HeaderPosition) => {
    positionRef.current = position;
    setIsSlim(position.isSlim);
    setIsHidden(position.isHidden);
  }, []);

  useEffect(() => {
    let last = window.scrollY;

    function update() {
      // Some phones report places above the top while the page bounces.
      const place = Math.max(0, window.scrollY);
      // Who scrolls up during a peek wants to keep the header.
      if (place < last) window.clearTimeout(peekTimerRef.current);
      last = place;
      show(moveHeader(positionRef.current, place, headerRef.current?.offsetHeight ?? 0));
      const end = area?.current?.getBoundingClientRect().bottom ?? 0;
      setIsOnGround(place <= TOP_PX || end > COLOUR_LINE_PX);
    }

    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [area, headerRef, show]);

  useEffect(() => () => window.clearTimeout(peekTimerRef.current), []);

  const peek = useCallback(() => {
    if (!positionRef.current.isHidden) return;
    show({ isSlim: true, isHidden: false, turn: window.scrollY });
    peekTimerRef.current = window.setTimeout(() => {
      if (window.scrollY > TOP_PX) {
        show({ isSlim: true, isHidden: true, turn: window.scrollY });
      }
    }, PEEK_MS);
  }, [show]);

  return { isSlim, isHidden, isOnGround, peek };
}
