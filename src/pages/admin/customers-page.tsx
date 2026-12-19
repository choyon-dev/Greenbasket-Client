import { DataList } from '@/components/data-list';
import { DataTable, ROW_ACTION_CLASSES } from '@/components/data-table';
import { FilterBar, FilterSelect } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { SearchInput } from '@/components/search-input';
import { CustomerPanel } from '@/features/customers/customer-panel';
import {
  CUSTOMER_STATUS_LABELS,
  useCustomers,
  type Customer,
} from '@/features/customers/customers-api';
import { formatDate } from '@/lib/format';
import { useUrlFilters } from '@/lib/use-url-filters';

const FILTERS = ['search', 'status'] as const;

export function CustomersPage() {
  const { filters, page, changeFilters, clearFilters, changePage, openId, open, close } =
    useUrlFilters(FILTERS);
  const customers = useCustomers({ ...filters, page });

  const renderName = (customer: Customer) => (
    <div>
      <button type="button" className={ROW_ACTION_CLASSES} onClick={() => open(customer.id)}>
        {customer.name}
      </button>
      <p className="text-sm break-all text-base-content/75">{customer.email}</p>
    </div>
  );
  const renderStatus = ({ status }: Customer) => (
    <span
      className={`rounded-full px-3 py-1 text-sm font-medium ${status === 'active' ? 'bg-tint-mint' : 'bg-tint-peach'}`}
    >
      {CUSTOMER_STATUS_LABELS[status]}
    </span>
  );

  return (
    <>
      <PageHeader title="Customers" />
      <section
        aria-label="Customer list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <FilterBar
          hasFilters={Object.values(filters).some(Boolean)}
          onClear={clearFilters}
          search={
            <SearchInput
              label="Search customers"
              placeholder="Name, email or phone"
              value={filters.search}
              onChange={(search) => changeFilters({ search })}
            />
          }
        >
          <FilterSelect
            label="Status"
            allLabel="All customers"
            options={CUSTOMER_STATUS_LABELS}
            value={filters.status}
            onChange={(status) => changeFilters({ status })}
          />
        </FilterBar>

        <DataList
          query={customers}
          name="customers"
          empty={{
            title: 'No customers found',
            description: 'People appear here after they create an account.',
          }}
          onPageChange={changePage}
        >
          {(items) => (
            <DataTable
              isCompact
              items={items}
              getKey={({ id }) => id}
              columns={[
                { title: 'Customer', render: renderName },
                { title: 'Phone', render: ({ phone }) => phone ?? 'Not given' },
                { title: 'Since', render: ({ createdAt }) => formatDate(createdAt) },
                { title: 'Status', render: renderStatus },
              ]}
              renderCard={(customer) => (
                <div className="flex items-start justify-between gap-3">
                  {renderName(customer)}
                  {renderStatus(customer)}
                </div>
              )}
            />
          )}
        </DataList>
      </section>
      {openId && <CustomerPanel key={openId} customerId={openId} onClose={close} />}
    </>
  );
}
