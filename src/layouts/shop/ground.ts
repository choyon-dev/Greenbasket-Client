import { useLayoutEffect, type RefObject } from 'react';
import { useOutletContext } from 'react-router';
import type { AisleColour } from '@/features/catalogue/aisle-colour';

export interface Ground {
  colour: AisleColour;
  /** The part of the page with this colour. Below it, the header becomes white. */
  area: RefObject<Element | null>;
}

export interface GroundContext {
  setGround: (ground: Ground | undefined) => void;
}

/**
 * Gives the header of the shop the colour of the page, as long as the page is open. Without a
 * colour the header is white.
 */
export function useGround(colour: AisleColour | undefined, area: Ground['area']): void {
  const { setGround } = useOutletContext<GroundContext>();
  useLayoutEffect(() => {
    setGround(colour && { colour, area });
    return () => setGround(undefined);
  }, [colour, area, setGround]);
}
