/** A short comparison in words, or null when there is nothing to compare with. */
export function describeChange(current: number, previous: number): string | null {
  if (previous === 0) return null;
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return 'Same as the period before';
  return `${Math.abs(percent)}% ${percent > 0 ? 'more' : 'less'} than the period before`;
}

/** "2026-12-19" becomes "19 Dec", and "2026-12" becomes "Dec 2026". */
export function formatPeriod(period: string): string {
  const isMonth = period.length === 7;
  return new Intl.DateTimeFormat('en-GB', {
    ...(isMonth ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' }),
    timeZone: 'UTC',
  }).format(new Date(isMonth ? `${period}-01` : period));
}
