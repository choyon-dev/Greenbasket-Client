import type { UseQueryResult } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { PageLoader } from '@/components/page-loader';
import { useMyOrder } from '@/features/account/account-api';
import { useAdminOrder } from '@/features/orders/admin-orders-api';
import type { OrderDetails } from '@/features/orders/order-schemas';
import { Receipt } from '@/features/orders/receipt';

function ReceiptPage({ query, backTo }: { query: UseQueryResult<OrderDetails>; backTo: string }) {
  const { data: order, error, refetch } = query;
  if (order) return <Receipt order={order} backTo={backTo} />;
  return error ? (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Order receipt</h1>
      <ErrorNotice error={error} onRetry={() => void refetch()} />
    </main>
  ) : (
    <PageLoader />
  );
}

export function AdminReceiptPage() {
  const { orderId = '' } = useParams();
  return <ReceiptPage query={useAdminOrder(orderId)} backTo={`/admin/orders?open=${orderId}`} />;
}

/** The server gives customers only their own orders. */
export function MyReceiptPage() {
  const { orderId = '' } = useParams();
  return <ReceiptPage query={useMyOrder(orderId)} backTo={`/account/orders/${orderId}`} />;
}
