import { Link } from 'react-router';
import { Card } from '@/components/card';
import { ErrorNotice } from '@/components/error-notice';
import { ListSkeleton } from '@/components/skeletons';
import { useAccountSummary } from '@/features/account/account-api';
import { MyOrderTable } from '@/features/account/my-order-table';
import { AccountAssistantCard } from '@/features/assistant/account-assistant';
import { OrderStatusTiles } from '@/features/orders/order-status-tiles';
import { useCurrentUser } from '@/features/session/use-current-user';
import { PageTitle } from '@/features/store/page-title';

/** The counts that a customer cares about. */
const CUSTOMER_STATUSES = ['pending', 'processing', 'delivered', 'cancelled'] as const;

export function AccountOverviewPage() {
  const { data: user } = useCurrentUser();
  const { data: summary, error, refetch } = useAccountSummary();

  return (
    <>
      <PageTitle title="My account" />
      <h1>Hello, {user?.name.split(' ')[0]}</h1>
      {summary ? (
        <>
          <OrderStatusTiles
            counts={summary.orders}
            listPath="/account/orders"
            statuses={CUSTOMER_STATUSES}
          />
          <AccountAssistantCard />
          <Card
            title="Recent orders"
            action={
              summary.recentOrders.length > 0 && (
                <Link to="/account/orders" className="link">
                  View all orders
                </Link>
              )
            }
          >
            {summary.recentOrders.length > 0 ? (
              <MyOrderTable orders={summary.recentOrders} />
            ) : (
              <p>You have not ordered yet. Your orders appear here, and you can follow them.</p>
            )}
          </Card>
        </>
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <ListSkeleton label="Loading your orders" />
      )}
    </>
  );
}
