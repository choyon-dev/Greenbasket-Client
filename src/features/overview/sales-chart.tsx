import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatTaka, formatTakaShort } from '@/lib/format';
import type { SalesPeriod } from './overview-api';
import { formatPeriod } from './sales-change';

export type SalesMeasure = 'grossOrderValue' | 'collected';

interface SalesChartProps {
  periods: SalesPeriod[];
  measure: SalesMeasure;
  label: string;
}

const AXIS_TEXT = { fill: 'var(--color-neutral-content)', fontSize: 14 };

interface ChartTooltipProps {
  active?: boolean;
  payload?: readonly { payload?: SalesPeriod }[];
  measure: SalesMeasure;
}

function ChartTooltip({ active, payload, measure }: ChartTooltipProps) {
  const period = payload?.[0]?.payload;
  if (!active || !period) return null;
  return (
    <div className="rounded-field bg-base-100 px-4 py-2.5 text-base-content">
      <p className="text-sm">{formatPeriod(period.period)}</p>
      <p className="text-lg font-semibold tabular-nums">{formatTaka(period[measure])}</p>
    </div>
  );
}

/** One series of bars on the deep green panel. The same numbers follow as a table for screen readers. */
export function SalesChart({ periods, measure, label }: SalesChartProps) {
  return (
    <>
      <div aria-hidden="true" className="h-56 w-full sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            accessibilityLayer={false}
            data={periods}
            margin={{ top: 8, right: 0, bottom: 0, left: -12 }}
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--color-neutral-content)"
              strokeOpacity={0.16}
            />
            <XAxis
              dataKey="period"
              tickFormatter={formatPeriod}
              tick={AXIS_TEXT}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={28}
            />
            <YAxis
              tickFormatter={formatTakaShort}
              tick={AXIS_TEXT}
              tickLine={false}
              axisLine={false}
              tickCount={4}
              width={56}
            />
            <Tooltip
              content={({ active, payload }) => (
                <ChartTooltip active={active} payload={payload} measure={measure} />
              )}
              cursor={{ fill: 'var(--color-neutral-content)', fillOpacity: 0.12 }}
            />
            <Bar
              dataKey={measure}
              fill="var(--color-leaf)"
              activeBar={{ fill: 'var(--color-neutral-content)' }}
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* A table ignores the size that hides it, so a wrapper hides it instead. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <tbody>
            {periods.map((period) => (
              <tr key={period.period}>
                <th scope="row">{formatPeriod(period.period)}</th>
                <td>{formatTaka(period[measure])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
