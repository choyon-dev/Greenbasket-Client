/** Bangladesh has no daylight saving time, so the distance to UTC never changes. */
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

/** A moment as the value of a `datetime-local` input, in Dhaka time: 2026-03-10T14:05. */
export function toDhakaInput(date: string): string {
  return new Date(new Date(date).getTime() + DHAKA_OFFSET_MS).toISOString().slice(0, 16);
}

/** The opposite direction. The time zone of the computer does not matter. */
export function fromDhakaInput(value: string): string {
  return new Date(`${value}:00+06:00`).toISOString();
}
