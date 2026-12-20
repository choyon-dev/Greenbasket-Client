import { useEffect, useState } from 'react';
import type { Aisle } from '@/features/content/use-home-page';
import { prefersReducedMotion } from '@/lib/reduced-motion';

/** 1 moves everything to the left, so the next aisle arrives from the right. -1 is the way back. */
export type Direction = 1 | -1;

/**
 * Clearly longer than the slowest movement in styles/shop-theme.css, because a busy device begins
 * late. Until then, the old slide waits beside the screen.
 */
const LONGEST_MOVE_MS = 1_500;

export interface Slide {
  aisle: Aisle;
  /** The first aisle of a visit stands still. */
  motion?: 'in' | 'out';
  /** Where the slide comes from or goes to: 1 is the right side, -1 the left one. */
  side: Direction;
}

/** Remembers which aisles still leave the screen, after `move` told where the page goes. */
export function useSlides(aisles: Aisle[], current: Aisle) {
  const [leaving, setLeaving] = useState<{ id: string; side: Direction }[]>([]);
  const [direction, setDirection] = useState<Direction>();

  useEffect(() => {
    if (leaving.length === 0) return;
    const timer = window.setTimeout(() => setLeaving([]), LONGEST_MOVE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  function move(nextId: string, nextDirection: Direction) {
    if (prefersReducedMotion()) return;
    const { id } = current.category;
    setDirection(nextDirection);
    setLeaving((previous) => [
      ...previous.filter((slide) => slide.id !== nextId && slide.id !== id),
      { id, side: nextDirection === 1 ? -1 : 1 },
    ]);
  }

  const slides = aisles.flatMap((aisle): Slide[] => {
    if (aisle === current) return [{ aisle, motion: direction && 'in', side: direction ?? 1 }];
    const found = leaving.find(({ id }) => id === aisle.category.id);
    return found ? [{ aisle, motion: 'out', side: found.side }] : [];
  });
  return { slides, move };
}
