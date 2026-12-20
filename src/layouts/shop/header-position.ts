/** So close to the top, the header has its full size. */
export const TOP_PX = 4;
/** Small movements of a finger change nothing. Showing the header takes a clearer movement. */
const HIDE_AFTER_PX = 8;
const SHOW_AFTER_PX = 24;

export interface HeaderPosition {
  isSlim: boolean;
  isHidden: boolean;
  /** Where the current movement began. The distance to it decides about the next change. */
  turn: number;
}

export const AT_THE_TOP: HeaderPosition = { isSlim: false, isHidden: false, turn: 0 };

/**
 * What the header does when the page has moved to `place`: full at the top, hidden while people
 * scroll down, and slim as soon as they scroll up.
 */
export function moveHeader(
  { isSlim, isHidden, turn }: HeaderPosition,
  place: number,
  headerHeight: number,
): HeaderPosition {
  if (place <= TOP_PX) return AT_THE_TOP;
  if (isHidden) {
    const lowest = Math.max(turn, place);
    return lowest - place > SHOW_AFTER_PX
      ? { isSlim: true, isHidden: false, turn: place }
      : { isSlim, isHidden, turn: lowest };
  }
  const highest = Math.min(turn, place);
  return place - highest > HIDE_AFTER_PX && place > headerHeight
    ? { isSlim, isHidden: true, turn: place }
    : { isSlim, isHidden, turn: highest };
}
