import { Plus } from 'lucide-react';
import { DataList } from '@/components/data-list';
import { DataTable, ROW_ACTION_CLASSES } from '@/components/data-table';
import { FilterBar } from '@/components/filter-bar';
import { PageHeader } from '@/components/page-header';
import { SearchInput } from '@/components/search-input';
import { CouponPanel } from '@/features/coupons/coupon-panel';
import { useCoupons, type Coupon } from '@/features/coupons/coupons-api';
import { formatDate, formatNumber, formatTaka } from '@/lib/format';
import { useUrlFilters } from '@/lib/use-url-filters';

const NEW = 'new';

const STATES: Record<Coupon['state'], { text: string; tint: string }> = {
  active: { text: 'Works now', tint: 'bg-tint-mint' },
  scheduled: { text: 'Starts later', tint: 'bg-tint-sky' },
  ended: { text: 'Ended', tint: 'bg-tint-plum' },
  used_up: { text: 'Used up', tint: 'bg-tint-peach' },
  off: { text: 'Switched off', tint: 'bg-base-200' },
};

function StateLabel({ state }: Pick<Coupon, 'state'>) {
  const { text, tint } = STATES[state];
  return (
    <span className={`rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap ${tint}`}>
      {text}
    </span>
  );
}

function describeDiscount({ type, value, minSubtotal }: Coupon): string {
  const discount = type === 'percent' ? `${value}% off` : `${formatTaka(value)} off`;
  return minSubtotal ? `${discount} from ${formatTaka(minSubtotal)}` : discount;
}

function describePeriod({ startsOn, endsOn }: Coupon): string {
  if (startsOn && endsOn) return `${formatDate(startsOn)} to ${formatDate(endsOn)}`;
  if (startsOn) return `From ${formatDate(startsOn)}`;
  return endsOn ? `Until ${formatDate(endsOn)}` : 'Always';
}

function describeUses({ usedCount, usageLimit }: Coupon): string {
  const used = formatNumber(usedCount);
  return usageLimit ? `${used} of ${formatNumber(usageLimit)}` : used;
}

export function CouponsPage() {
  const url = useUrlFilters(['search']);
  const { filters, page, openId, open, close } = url;
  const coupons = useCoupons({ ...filters, page });
  const openCoupon = coupons.data?.items.find(({ id }) => id === openId);

  const newButton = (
    <button type="button" className="btn btn-primary" onClick={() => open(NEW)}>
      <Plus aria-hidden="true" className="size-5" />
      New coupon
    </button>
  );
  const renderCode = (coupon: Coupon) => (
    <button type="button" className={ROW_ACTION_CLASSES} onClick={() => open(coupon.id)}>
      {coupon.code}
    </button>
  );

  return (
    <>
      <PageHeader title="Coupons" action={newButton} />
      <section
        aria-label="Coupon list"
        className="flex flex-col gap-6 rounded-box bg-base-100 p-5 sm:p-6"
      >
        <FilterBar
          hasFilters={filters.search !== ''}
          onClear={url.clearFilters}
          search={
            <SearchInput
              label="Search coupons"
              placeholder="Code"
              value={filters.search}
              onChange={(search) => url.changeFilters({ search })}
            />
          }
        />
        <DataList
          query={coupons}
          name="coupons"
          empty={{
            title: 'No coupons found',
            description: 'A coupon gives customers who know its code a discount at checkout.',
            action: newButton,
          }}
          onPageChange={url.changePage}
        >
          {(items) => (
            <DataTable
              items={items}
              getKey={({ id }) => id}
              columns={[
                { title: 'Code', render: renderCode },
                { title: 'Discount', render: describeDiscount },
                { title: 'Period', render: describePeriod },
                { title: 'Used', render: describeUses },
                { title: 'State', render: ({ state }) => <StateLabel state={state} /> },
              ]}
              renderCard={(coupon) => (
                <>
                  <div className="flex items-start justify-between gap-3">
                    {renderCode(coupon)}
                    <StateLabel state={coupon.state} />
                  </div>
                  <p>{describeDiscount(coupon)}</p>
                  <p className="text-sm text-base-content/75">
                    {describePeriod(coupon)}, used {describeUses(coupon)}
                  </p>
                </>
              )}
            />
          )}
        </DataList>
      </section>
      {(openId === NEW || openCoupon) && (
        <CouponPanel key={openId} coupon={openCoupon} onClose={close} />
      )}
    </>
  );
}
