import { useState } from 'react';
import { Link } from 'react-router';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ErrorNotice } from '@/components/error-notice';
import { SidePanel } from '@/components/side-panel';
import { FormSkeleton } from '@/components/skeletons';
import { OrderSection } from '@/features/orders/order-sections';
import { OrderStatusLabel } from '@/features/orders/status-label';
import { useCan } from '@/features/session/permissions';
import { formatCount, formatDate, formatTaka } from '@/lib/format';
import { useCustomer, useSetCustomerStatus, type CustomerDetails } from './customers-api';

function AccessSection({ customer }: { customer: CustomerDetails }) {
  const [isAsking, setIsAsking] = useState(false);
  const setStatus = useSetCustomerStatus(customer.id, () => setIsAsking(false));

  return (
    <OrderSection title="Access">
      {customer.status === 'active' ? (
        <>
          <p className="mb-3">This customer can sign in and place orders.</p>
          <button type="button" className="btn" onClick={() => setIsAsking(true)}>
            Deactivate customer
          </button>
        </>
      ) : (
        <>
          <p className="mb-3">This customer cannot use the account.</p>
          {setStatus.error && <ErrorNotice error={setStatus.error} />}
          <button
            type="button"
            className="btn btn-primary"
            disabled={setStatus.isPending}
            onClick={() => setStatus.mutate('active')}
          >
            {setStatus.isPending ? 'Saving…' : 'Activate customer'}
          </button>
        </>
      )}
      {isAsking && (
        <ConfirmDialog
          title={`Deactivate ${customer.name}?`}
          confirmLabel="Deactivate customer"
          pendingLabel="Saving…"
          isPending={setStatus.isPending}
          error={setStatus.error}
          onConfirm={() => setStatus.mutate('inactive')}
          onClose={() => setIsAsking(false)}
        >
          <p>The account stops working at once. Orders that are already placed continue.</p>
        </ConfirmDialog>
      )}
    </OrderSection>
  );
}

function CustomerContent({ customer }: { customer: CustomerDetails }) {
  const can = useCan();
  const { address, phone, orders, recentOrders } = customer;
  return (
    <div className="flex flex-col gap-5">
      <address className="not-italic">
        <p>
          <a href={`mailto:${customer.email}`} className="link break-words">
            {customer.email}
          </a>
        </p>
        {phone && (
          <p>
            <a href={`tel:${phone}`} className="link">
              {phone}
            </a>
          </p>
        )}
        {address && (
          <p>
            {address.addressLine}, {address.area}, {address.city}
          </p>
        )}
        <p className="mt-2 text-sm text-base-content/75">
          Customer since {formatDate(customer.createdAt)}
        </p>
      </address>

      <OrderSection title="Orders">
        {orders.total === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <>
            <p className="mb-4">
              {formatCount(orders.total, 'order')}, {orders.byStatus.delivered} delivered and{' '}
              {orders.byStatus.cancelled} cancelled.
            </p>
            <ul className="mb-4 flex flex-col gap-3">
              {recentOrders.map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3">
                  <div>
                    <Link to={`/admin/orders?open=${order.id}`} className="link font-medium">
                      {order.orderNumber}
                    </Link>
                    <p className="text-sm text-base-content/75">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <OrderStatusLabel status={order.status} />
                    <span className="tabular-nums">{formatTaka(order.grandTotal)}</span>
                  </div>
                </li>
              ))}
            </ul>
            <Link to={`/admin/orders?customerId=${customer.id}`} className="link">
              View all orders of this customer
            </Link>
          </>
        )}
      </OrderSection>
      {can('customers.edit') && <AccessSection customer={customer} />}
    </div>
  );
}

interface CustomerPanelProps {
  customerId: string;
  onClose: () => void;
}

export function CustomerPanel({ customerId, onClose }: CustomerPanelProps) {
  const { data: customer, error, refetch } = useCustomer(customerId);
  return (
    <SidePanel title={customer?.name ?? 'Customer'} onClose={onClose}>
      {customer ? (
        <CustomerContent customer={customer} />
      ) : error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : (
        <FormSkeleton label="Loading the customer" />
      )}
    </SidePanel>
  );
}
