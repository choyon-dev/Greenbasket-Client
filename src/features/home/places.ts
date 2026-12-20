/**
 * The design of the first screen: places around and inside the bag, in percent of their box. They
 * belong to the picture and not to a product. The store chooses which products stand here.
 */
interface GroceryPlace {
  /** The middle of the picture, on a phone and on a wide screen. */
  phone: { x: number; y: number } | null;
  wide: { x: number; y: number };
  turn: number;
}

export const GROCERY_PLACES: GroceryPlace[] = [
  { phone: { x: 16, y: 13 }, wide: { x: 14, y: 15 }, turn: -8 },
  { phone: { x: 50, y: 9 }, wide: { x: 57, y: 10 }, turn: 6 },
  { phone: { x: 84, y: 13 }, wide: { x: 85, y: 15 }, turn: 8 },
  { phone: { x: 12, y: 48 }, wide: { x: 11, y: 49 }, turn: 5 },
  { phone: { x: 88, y: 48 }, wide: { x: 87, y: 49 }, turn: -5 },
  { phone: { x: 12, y: 83 }, wide: { x: 14, y: 84 }, turn: -4 },
  { phone: { x: 88, y: 83 }, wide: { x: 86, y: 84 }, turn: 5 },
  // A phone has no room for the last one.
  { phone: null, wide: { x: 34, y: 9 }, turn: -10 },
];

/** Inside the bag, from back to front. */
export const BAG_PLACES = [
  { left: 27, top: -33, turn: -3 },
  { left: 3, top: -22, turn: -14 },
  { left: 52, top: -24, turn: 12 },
  { left: 15, top: -17, turn: -6 },
  { left: 40, top: -16, turn: 8 },
  { left: 1, top: -10, turn: -12 },
  { left: 53, top: -11, turn: 12 },
];
