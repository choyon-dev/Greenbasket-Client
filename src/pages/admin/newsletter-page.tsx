import { Download } from 'lucide-react';
import { DataList } from '@/components/data-list';
import { DataTable } from '@/components/data-table';
import { ErrorNotice } from '@/components/error-notice';
import { FilterBar, FilterSelect } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { SearchInput } from '@/components/search-input';
import {
  SUBSCRIBER_STATUS_LABELS,
  useExportSubscribers,
  useRemoveSubscriber,
  useSubscribers,
  type Subscriber,
} from '@/features/newsletter/newsletter-api';
import { useCan } from '@/features/session/permissions';
import { formatDate } from '@/lib/format';
import { useUrlFilters } from '@/lib/use-url-filters';

const FILTERS = ['search', 'status'] as const;

export function AdminNewsletterPage() {
  const { filters, page, changeFilters, clearFilters, changePage } = useUrlFilters(FILTERS);
  const subscribers = useSubscribers({ ...filters, page });
  const download = useExportSubscribers();
  const remove = useRemoveSubscriber();
  const can = useCan();
  const actionError = download.error ?? remove.error;

  const renderStatus = ({ status }: Subscriber) => (
    <span
      className={`rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap ${status === 'confirmed' ? 'bg-tint-mint' : 'bg-tint-butter'}`}
    >
      {SUBSCRIBER_STATUS_LABELS[status]}
    </span>
  );
  const renderRemove = ({ id, email }: Subscriber) =>
    can('customers.edit') && (
      <button
        type="button"
        className="btn btn-ghost btn-sm text-error"
        disabled={remove.isPending}
        onClick={() => remove.mutate(id)}
      >
        Remove<span className="sr-only"> {email}</span>
      </button>
    );

  return (
    <>
      <PageHeader
        title="Newsletter"
        action={
          <button
            type="button"
            className="btn"
            disabled={download.isPending}
            onClick={() => download.mutate()}
          >
            <Download aria-hidden="true" className="size-5" />
            {download.isPending ? 'Preparing…' : 'Export confirmed addresses'}
          </button>
        }
      />
      <p className="max-w-3xl">
        Visitors sign up in the footer of the shop while an email service is connected. Each address
        confirms itself with a link first, and every email has a link to stop.
      </p>
      {actionError && <ErrorNotice error={actionError} />}
      <section
        aria-label="Subscriber list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <FilterBar
          hasFilters={Object.values(filters).some(Boolean)}
          onClear={clearFilters}
          search={
            <SearchInput
              label="Search addresses"
              placeholder="Email"
              value={filters.search}
              onChange={(search) => changeFilters({ search })}
            />
          }
        >
          <FilterSelect
            label="Status"
            allLabel="All addresses"
            options={SUBSCRIBER_STATUS_LABELS}
            value={filters.status}
            onChange={(status) => changeFilters({ status })}
          />
        </FilterBar>
        <DataList
          query={subscribers}
          name="addresses"
          empty={{
            title: 'No addresses yet',
            description: 'Addresses appear here after visitors sign up in the shop.',
          }}
          onPageChange={changePage}
        >
          {(items) => (
            <DataTable
              isCompact
              items={items}
              getKey={({ id }) => id}
              columns={[
                {
                  title: 'Email',
                  render: ({ email }) => <span className="break-all">{email}</span>,
                },
                { title: 'Signed up', render: ({ createdAt }) => formatDate(createdAt) },
                { title: 'Status', render: renderStatus },
                { title: 'Action', render: renderRemove },
              ]}
              renderCard={(subscriber) => (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="break-all">{subscriber.email}</span>
                  {renderStatus(subscriber)}
                  {renderRemove(subscriber)}
                </div>
              )}
            />
          )}
        </DataList>
      </section>
    </>
  );
}
