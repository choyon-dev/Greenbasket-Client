import { useState } from 'react';
import { Link } from 'react-router';
import { DataList } from '@/components/data-list';
import { DataTable } from '@/components/data-table';
import { FilterSelect } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '@/features/orders/order-status';
import { PaymentStatusLabel } from '@/features/orders/status-label';
import {
  REFUND_STATUS_LABELS,
  useAdminPayments,
  type AdminPayment,
} from '@/features/payments/payments-api';
import { RefundDialog } from '@/features/payments/refund-dialog';
import { useCan } from '@/features/session/permissions';
import { formatDateTime, formatTaka } from '@/lib/format';
import { useUrlFilters } from '@/lib/use-url-filters';

const FILTERS = ['provider', 'status', 'refundStatus'] as const;

export function PaymentsPage() {
  const { filters, page, changeFilters, clearFilters, changePage } = useUrlFilters(FILTERS);
  const payments = useAdminPayments({ ...filters, page });
  const can = useCan();
  const [refundPayment, setRefundPayment] = useState<AdminPayment>();

  const renderTransaction = (payment: AdminPayment) => (
    <div>
      <p className="font-semibold break-all">{payment.transactionId}</p>
      <p className="text-sm text-base-content/75">{formatDateTime(payment.createdAt)}</p>
    </div>
  );
  const renderStatus = (payment: AdminPayment) => (
    <div className="flex flex-wrap items-center gap-2">
      <PaymentStatusLabel status={payment.status} />
      {payment.isHighRisk && <span className="text-sm font-medium">Marked as risky</span>}
    </div>
  );
  const renderAmount = (payment: AdminPayment) => (
    <span className="font-semibold tabular-nums">{formatTaka(payment.amount)}</span>
  );
  const renderActions = (payment: AdminPayment) => (
    <div className="flex flex-wrap items-center gap-3">
      {payment.refundStatus === 'required' && can('payments.refund') && (
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setRefundPayment(payment)}
        >
          {/* A refund with a number is already on its way. Asking again only checks it. */}
          {payment.refundReference ? 'Check refund' : 'Refund'}
        </button>
      )}
      <Link to={`/admin/orders?open=${payment.orderId}`} className="link whitespace-nowrap">
        View order
      </Link>
    </div>
  );

  return (
    <>
      <PageHeader title="Payments" />
      <section
        aria-label="Payment list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <div role="search" className="flex flex-wrap items-center gap-3">
          <FilterSelect
            label="Payment method"
            allLabel="All methods"
            options={PAYMENT_METHOD_LABELS}
            value={filters.provider}
            onChange={(provider) => changeFilters({ provider })}
          />
          <FilterSelect
            label="Payment status"
            allLabel="Any status"
            options={PAYMENT_STATUS_LABELS}
            value={filters.status}
            onChange={(status) => changeFilters({ status })}
          />
          <FilterSelect
            label="Refund"
            allLabel="With and without refund"
            options={REFUND_STATUS_LABELS}
            value={filters.refundStatus}
            onChange={(refundStatus) => changeFilters({ refundStatus })}
          />
          {Object.values(filters).some(Boolean) && (
            <button type="button" className="btn btn-ghost" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        <DataList
          query={payments}
          name="payments"
          empty={{
            title: 'No payments found',
            description: 'Payments appear here as soon as customers place orders.',
          }}
          onPageChange={changePage}
        >
          {(items) => (
            <DataTable
              items={items}
              getKey={({ id }) => id}
              columns={[
                { title: 'Transaction', render: renderTransaction },
                { title: 'Method', render: ({ provider }) => PAYMENT_METHOD_LABELS[provider] },
                { title: 'Status', render: renderStatus },
                { title: 'Actions', render: renderActions },
                { title: 'Amount', align: 'right', render: renderAmount },
              ]}
              renderCard={(payment) => (
                <>
                  <div className="flex items-start justify-between gap-4">
                    {renderTransaction(payment)}
                    {renderAmount(payment)}
                  </div>
                  <p>{PAYMENT_METHOD_LABELS[payment.provider]}</p>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {renderStatus(payment)}
                    {renderActions(payment)}
                  </div>
                </>
              )}
            />
          )}
        </DataList>
      </section>
      {refundPayment && (
        <RefundDialog payment={refundPayment} onClose={() => setRefundPayment(undefined)} />
      )}
    </>
  );
}
