import { z } from 'zod';
import { DataList } from '@/components/data-list';
import { FilterSelect } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { useStaff } from '@/features/staff/staff-api';
import { formatDateTime } from '@/lib/format';
import { usePageData } from '@/lib/use-page-data';
import { useUrlFilters } from '@/lib/use-url-filters';

const PAGE_SIZE = 20;
const FILTERS = ['actorId', 'from', 'to'] as const;

const activitySchema = z.object({
  id: z.string(),
  actorName: z.string().nullable(),
  title: z.string(),
  target: z.string(),
  changes: z.array(
    z.object({ label: z.string(), from: z.string().nullable(), to: z.string().nullable() }),
  ),
  createdAt: z.string(),
});

type ActivityChange = z.infer<typeof activitySchema>['changes'][number];

function describeChange({ label, from, to }: ActivityChange): string {
  if (from !== null && to !== null) return `${label}: ${from} → ${to}`;
  return to === null ? label : `${label}: ${to}`;
}

export function ActivityPage() {
  const { filters, page, changeFilters, clearFilters, changePage } = useUrlFilters(FILTERS);
  const { data: staffData } = useStaff();
  const activities = usePageData({
    queryKey: ['admin', 'activity'],
    path: '/admin/activity',
    schema: activitySchema,
    params: { ...filters, page, limit: PAGE_SIZE },
  });

  return (
    <>
      <PageHeader title="Activity" />
      <section
        aria-label="Activity list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <div role="search" className="flex flex-wrap items-center gap-3">
          <FilterSelect
            label="Person"
            allLabel="Everybody"
            options={Object.fromEntries(staffData?.staff.map(({ id, name }) => [id, name]) ?? [])}
            value={filters.actorId}
            onChange={(actorId) => changeFilters({ actorId })}
          />
          <label className="input w-full sm:w-auto">
            <span>From</span>
            <input
              type="date"
              value={filters.from}
              max={filters.to || undefined}
              onChange={(event) => changeFilters({ from: event.target.value })}
            />
          </label>
          <label className="input w-full sm:w-auto">
            <span>To</span>
            <input
              type="date"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(event) => changeFilters({ to: event.target.value })}
            />
          </label>
          {Object.values(filters).some(Boolean) && (
            <button type="button" className="btn btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
        <DataList
          query={activities}
          name="the activity"
          empty={{
            title: 'Nothing recorded',
            description:
              'Changes of products, settings, customers and staff appear here. Orders and stock have their own history.',
          }}
          onPageChange={changePage}
        >
          {(items) => (
            <ul>
              {items.map(({ id, actorName, title, target, changes, createdAt }) => (
                <li
                  key={id}
                  className="flex flex-col gap-x-6 gap-y-1 border-b border-base-300 py-3 first:pt-0 last:border-0 sm:flex-row sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-words">
                      <span className="font-medium">{title}</span> {target}
                    </p>
                    {changes.length > 0 && (
                      <ul className="mt-1 text-sm">
                        {changes.map((change) => (
                          <li key={change.label}>{describeChange(change)}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <p className="shrink-0 text-sm text-base-content/75 sm:text-right">
                    {actorName ?? 'Unknown person'}
                    <span className="sm:block"> {formatDateTime(createdAt)}</span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </DataList>
      </section>
    </>
  );
}
