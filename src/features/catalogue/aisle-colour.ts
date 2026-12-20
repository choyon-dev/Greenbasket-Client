import { z } from 'zod';

/** The colour sets of styles/aisle-colours.css, with the names for the dashboard. */
export const AISLE_COLOURS = {
  mango: 'Mango yellow',
  tomato: 'Tomato red',
  lagoon: 'Lagoon green',
  blueberry: 'Blueberry blue',
  aubergine: 'Aubergine purple',
  rose: 'Rose pink',
  leaf: 'Leaf green',
  lime: 'Lime',
  orange: 'Orange',
  cocoa: 'Cocoa brown',
} as const;

export type AisleColour = keyof typeof AISLE_COLOURS;
export const AISLE_COLOUR_NAMES = Object.keys(AISLE_COLOURS) as AisleColour[];

export const aisleColourSchema = z.enum(AISLE_COLOUR_NAMES);
