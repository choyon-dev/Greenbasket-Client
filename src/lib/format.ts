export const PAISA_PER_TAKA = 100;
const DHAKA = 'Asia/Dhaka';

const takaFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const numberFormat = new Intl.NumberFormat('en-IN');
const compactFormat = new Intl.NumberFormat('en', { notation: 'compact' });
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: DHAKA });
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: DHAKA,
});

/** The server sends money in whole paisa: 125050 becomes "1,250.5". */
export function formatTakaAmount(paisa: number): string {
  return takaFormat.format(paisa / PAISA_PER_TAKA);
}

export function formatTaka(paisa: number): string {
  return `৳${formatTakaAmount(paisa)}`;
}

/** Short form for the axis of a chart: 12500000 becomes "125K". */
export function formatTakaShort(paisa: number): string {
  return compactFormat.format(paisa / PAISA_PER_TAKA);
}

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** "1 item", "3 items" */
export function formatCount(count: number, singular: string, plural = `${singular}s`): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}

export function formatDate(date: string): string {
  return dateFormat.format(new Date(date));
}

export function formatDateTime(date: string): string {
  return dateTimeFormat.format(new Date(date));
}

/** The current hour in Dhaka, from 0 to 23. */
export function getDhakaHour(now: Date): number {
  return Number(
    new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: DHAKA }).format(
      now,
    ),
  );
}

/** A calendar day in Dhaka as YYYY-MM-DD, moved by a number of days. */
export function getDhakaDay(now: Date, offsetDays = 0): string {
  const moved = new Date(now.getTime() + offsetDays * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: DHAKA }).format(moved);
}
