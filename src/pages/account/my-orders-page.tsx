import { DataList } from '@/components/data-list';
import { FilterSelect } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { useMyOrders } from '@/features/account/account-api';
import { MyOrderTable } from '@/features/account/my-order-table';
import { ORDER_STATUS_LABELS } from '@/features/orders/order-status';
import { useUrlFilters } from '@/lib/use-url-filters';

export function MyOrdersPage() {
  const { filters, page, changeFilters, changePage } = useUrlFilters(['status'] as const);
  const orders = useMyOrders({ ...filters, page });

  return (
    <>
      <PageHeader
        title="My orders"
        action={
          <FilterSelect
            label="Status"
            allLabel="All orders"
            options={ORDER_STATUS_LABELS}
            value={filters.status}
            onChange={(status) => changeFilters({ status })}
          />
        }
      />
      <section aria-label="Order list" className="rounded-box bg-base-100 p-5 sm:p-6">
        <DataList
          query={orders}
          name="your orders"
          empty={{
            title: 'No orders here',
            description: filters.status
              ? 'You have no orders with this status.'
              : 'You have not ordered yet. Your orders appear here, and you can follow them.',
          }}
          onPageChange={changePage}
        >
          {(items) => <MyOrderTable orders={items} />}
        </DataList>
      </section>
    </>
  );
}
