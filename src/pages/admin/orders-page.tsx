import { DataList } from '@/components/data-list';
import { FilterBar, FilterSelect } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { SearchInput } from '@/components/search-input';
import { AdminOrderPanel } from '@/features/orders/admin-order-panel';
import { useAdminOrders, useOrderCounts } from '@/features/orders/admin-orders-api';
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '@/features/orders/order-status';
import { ExportOrdersButton } from '@/features/orders/export-orders-button';
import { useCan } from '@/features/session/permissions';
import { OrderStatusTiles } from '@/features/orders/order-status-tiles';
import { OrderTable } from '@/features/orders/order-table';
import { useUrlFilters } from '@/lib/use-url-filters';

/** `status` is chosen with the tiles, so it is not part of "Clear filters". */
const FILTERS = ['search', 'paymentMethod', 'paymentStatus', 'from', 'to', 'customerId'] as const;

export function OrdersPage() {
  const url = useUrlFilters(FILTERS);
  const { status } = useUrlFilters(['status'] as const).filters;
  const { filters, page, changeFilters } = url;
  const orders = useAdminOrders({ ...filters, status, page });
  const { data: counts } = useOrderCounts();
  const can = useCan();

  return (
    <>
      <PageHeader
        title="Orders"
        action={can('orders.export') && <ExportOrdersButton filters={{ ...filters, status }} />}
      />
      {counts ? (
        <OrderStatusTiles counts={counts} current={status} />
      ) : (
        <div className="h-20 skeleton" />
      )}

      <section
        aria-label="Order list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <FilterBar
          hasFilters={Object.values(filters).some(Boolean)}
          onClear={url.clearFilters}
          search={
            <SearchInput
              label="Search orders"
              placeholder="Order number, name, phone or email"
              value={filters.search}
              onChange={(search) => changeFilters({ search })}
            />
          }
        >
          <FilterSelect
            label="Payment method"
            allLabel="All methods"
            options={PAYMENT_METHOD_LABELS}
            value={filters.paymentMethod}
            onChange={(paymentMethod) => changeFilters({ paymentMethod })}
          />
          <FilterSelect
            label="Payment status"
            allLabel="Paid and unpaid"
            options={PAYMENT_STATUS_LABELS}
            value={filters.paymentStatus}
            onChange={(paymentStatus) => changeFilters({ paymentStatus })}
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
        </FilterBar>
        {filters.customerId && <p>Showing the orders of one customer.</p>}

        <DataList
          query={orders}
          name="orders"
          empty={{
            title: 'No orders found',
            description:
              'Try another status or fewer filters. New orders appear here by themselves.',
          }}
          onPageChange={url.changePage}
        >
          {(items) => <OrderTable orders={items} onOpen={url.open} />}
        </DataList>
      </section>

      {url.openId && <AdminOrderPanel key={url.openId} orderId={url.openId} onClose={url.close} />}
    </>
  );
}
