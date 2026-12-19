import { useSearchParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { Pagination } from '@/components/pagination';
import { AdminOrderList } from '@/features/orders/admin-order-list';
import { AdminOrderPanel } from '@/features/orders/admin-order-panel';
import { useAdminOrders, type AdminOrderFilters } from '@/features/orders/admin-orders-api';
import { OrderFilterBar } from '@/features/orders/order-filter-bar';
import { OrderStatusTiles } from '@/features/orders/order-status-tiles';
import { useAdminSummary } from '@/features/overview/overview-api';

const OPEN_ORDER_PARAM = 'order';

/** The URL holds all filters and the open order, so refresh, back button and shared links work. */
function useOrdersLocation() {
  const [searchParams, setSearchParams] = useSearchParams();
  const get = (name: string) => searchParams.get(name) ?? '';

  const filters: AdminOrderFilters = {
    page: Math.max(1, Number.parseInt(get('page'), 10) || 1),
    search: get('search'),
    status: get('status'),
    paymentMethod: get('paymentMethod'),
    paymentStatus: get('paymentStatus'),
    from: get('from'),
    to: get('to'),
  };

  function update(changes: Record<string, string | number | undefined>, replace: boolean) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [name, value] of Object.entries(changes)) {
          if (value) next.set(name, String(value));
          else next.delete(name);
        }
        return next;
      },
      { replace },
    );
  }

  return {
    filters,
    openOrderId: searchParams.get(OPEN_ORDER_PARAM),
    // Another filter starts again at the first page.
    changeFilters: (changes: Partial<AdminOrderFilters>) =>
      update({ ...changes, page: undefined }, true),
    changePage: (page: number) => update({ page: page > 1 ? page : undefined }, false),
    openOrder: (id: string) => update({ [OPEN_ORDER_PARAM]: id }, false),
    closeOrder: () => update({ [OPEN_ORDER_PARAM]: undefined }, true),
  };
}

const NO_FILTERS = { search: '', paymentMethod: '', paymentStatus: '', from: '', to: '' };

export function OrdersPage() {
  const { filters, openOrderId, changeFilters, changePage, openOrder, closeOrder } =
    useOrdersLocation();
  const { data, error, refetch, isPlaceholderData } = useAdminOrders(filters);
  const { data: summary } = useAdminSummary();

  return (
    <>
      <title>Orders | GreenBasket</title>
      <h1 className="text-3xl font-semibold">Orders</h1>
      {summary ? (
        <OrderStatusTiles counts={summary.orders} current={filters.status} />
      ) : (
        <div className="h-20 skeleton" />
      )}

      <section
        aria-label="Order list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <OrderFilterBar
          filters={filters}
          onChange={changeFilters}
          onClear={() => changeFilters(NO_FILTERS)}
        />

        {data ? (
          <div
            aria-busy={isPlaceholderData}
            className={`flex flex-col gap-6 ${isPlaceholderData ? 'opacity-60' : ''}`}
          >
            {data.items.length > 0 ? (
              <AdminOrderList orders={data.items} onOpen={openOrder} />
            ) : (
              <div className="py-16 text-center">
                <h2 className="text-lg font-semibold">No orders found</h2>
                <p className="mt-1 text-base-content/75">
                  Try another status or fewer filters. New orders appear here by themselves.
                </p>
              </div>
            )}
            <Pagination meta={data.meta} onPageChange={changePage} />
          </div>
        ) : error ? (
          <ErrorNotice error={error} onRetry={() => void refetch()} />
        ) : (
          <div role="status" className="flex flex-col gap-3">
            <span className="sr-only">Loading orders</span>
            {[1, 2, 3, 4, 5].map((row) => (
              <div key={row} className="h-14 skeleton" />
            ))}
          </div>
        )}
      </section>

      {openOrderId && (
        <AdminOrderPanel key={openOrderId} orderId={openOrderId} onClose={closeOrder} />
      )}
    </>
  );
}
