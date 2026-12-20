import { useLayoutEffect } from 'react';
import { useOutletContext } from 'react-router';
import type { AisleColour } from '@/features/catalogue/aisle-colour';

export interface GroundContext {
  setGround: (colour: AisleColour | undefined) => void;
}

/**
 * Gives the header of the shop the colour of the page, as long as the page is open. Without a
 * colour the header is white.
 */
export function useGround(colour: AisleColour | undefined): void {
  const { setGround } = useOutletContext<GroundContext>();
  useLayoutEffect(() => {
    setGround(colour);
    return () => setGround(undefined);
  }, [colour, setGround]);
}
