import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { ErrorNotice } from '@/components/error-notice';
import { FormField, SelectField, TakaField, ToggleField } from '@/components/form-fields';
import { FormFooter } from '@/components/form-footer';
import { SidePanel } from '@/components/side-panel';
import { showServerErrors } from '@/lib/server-errors';
import { couponFormSchema, getCouponDefaults, type CouponFormInput } from './coupon-form-schema';
import { useDeleteCoupon, useSaveCoupon, type Coupon, type CouponInput } from './coupons-api';

interface CouponPanelProps {
  /** Undefined for a new coupon. */
  coupon?: Coupon;
  onClose: () => void;
}

function DeleteUnusedCoupon({ coupon, onClose }: { coupon: Coupon; onClose: () => void }) {
  const deletion = useDeleteCoupon(onClose);
  return (
    <div className="mt-8 flex flex-col items-start gap-3 border-t border-base-300 pt-6">
      <p>No order uses this coupon, so you can delete it.</p>
      {deletion.error && <ErrorNotice error={deletion.error} />}
      <button
        type="button"
        className="btn"
        disabled={deletion.isPending}
        onClick={() => deletion.mutate(coupon.id)}
      >
        {deletion.isPending ? 'Deleting…' : 'Delete coupon'}
      </button>
    </div>
  );
}

export function CouponPanel({ coupon, onClose }: CouponPanelProps) {
  const { register, control, handleSubmit, setError, formState } = useForm<
    CouponFormInput,
    unknown,
    CouponInput
  >({ resolver: zodResolver(couponFormSchema), defaultValues: getCouponDefaults(coupon) });
  const { errors } = formState;
  const type = useWatch({ control, name: 'type' });
  const save = useSaveCoupon(coupon?.id, onClose);

  return (
    <SidePanel title={coupon ? 'Edit coupon' : 'New coupon'} onClose={onClose}>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) =>
          void handleSubmit((values) =>
            save.mutate(values, {
              onError: (error) =>
                showServerErrors(error, setError, ['code', 'value', 'startsOn', 'endsOn']),
            }),
          )(event)
        }
      >
        <FormField
          label="Code"
          hint="What customers type at checkout. Small and capital letters are the same."
          autoComplete="off"
          error={errors.code?.message}
          {...register('code')}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField label="Discount" {...register('type')}>
            <option value="percent">Percent</option>
            <option value="amount">Fixed amount</option>
          </SelectField>
          {type === 'percent' ? (
            <FormField
              label="Percent"
              inputMode="numeric"
              error={errors.value?.message}
              {...register('value')}
            />
          ) : (
            <TakaField label="Amount" error={errors.value?.message} {...register('value')} />
          )}
          <TakaField
            label="Smallest order (optional)"
            hint="Counted without delivery."
            error={errors.minSubtotal?.message}
            {...register('minSubtotal')}
          />
          {type === 'percent' && (
            <TakaField
              label="Largest discount (optional)"
              error={errors.maxDiscount?.message}
              {...register('maxDiscount')}
            />
          )}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            type="date"
            label="First day (optional)"
            error={errors.startsOn?.message}
            {...register('startsOn')}
          />
          <FormField
            type="date"
            label="Last day (optional)"
            error={errors.endsOn?.message}
            {...register('endsOn')}
          />
          <FormField
            label="Uses in total"
            hint="Empty means no limit."
            inputMode="numeric"
            error={errors.usageLimit?.message}
            {...register('usageLimit')}
          />
          <FormField
            label="Uses for each customer"
            hint="Empty means no limit."
            inputMode="numeric"
            error={errors.limitPerCustomer?.message}
            {...register('limitPerCustomer')}
          />
        </div>
        <ToggleField
          label="Switched on"
          hint="Off means that nobody can use the code."
          {...register('isActive')}
        />
        <FormFooter
          submitLabel="Save coupon"
          pendingLabel="Saving…"
          isPending={save.isPending}
          error={save.error}
        />
      </form>
      {coupon && coupon.usedCount === 0 && <DeleteUnusedCoupon coupon={coupon} onClose={onClose} />}
    </SidePanel>
  );
}
