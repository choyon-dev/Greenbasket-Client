import { X } from 'lucide-react';
import { useId, useState } from 'react';
import { useCheckCoupon } from './checkout-api';

interface CouponFieldProps {
  appliedCode: string | null;
  onApply: (code: string | null) => void;
}

/** The server checks the code. A refused one says why and changes nothing. */
export function CouponField({ appliedCode, onApply }: CouponFieldProps) {
  const inputId = useId();
  const errorId = useId();
  const [code, setCode] = useState('');
  const check = useCheckCoupon();

  if (appliedCode) {
    return (
      <p role="status" className="flex flex-wrap items-center gap-2">
        <span className="rounded-selector bg-base-200 px-3 py-1 font-semibold">{appliedCode}</span>
        is applied.
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          aria-label={`Remove the coupon ${appliedCode}`}
          onClick={() => onApply(null)}
        >
          <X aria-hidden="true" className="size-4" />
          Remove
        </button>
      </p>
    );
  }

  const apply = () => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;
    check.mutate(trimmed, { onSuccess: ({ couponCode }) => onApply(couponCode) });
  };

  return (
    <div>
      <label htmlFor={inputId} className="font-medium">
        Coupon code (optional)
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={inputId}
          value={code}
          autoComplete="off"
          aria-invalid={check.error ? true : undefined}
          aria-describedby={check.error ? errorId : undefined}
          onChange={(event) => setCode(event.target.value)}
          onKeyDown={(event) => {
            // Its own action, so Enter here never places the order.
            if (event.key === 'Enter') {
              event.preventDefault();
              apply();
            }
          }}
          className="input min-w-0 flex-1 uppercase"
        />
        <button type="button" className="btn" disabled={check.isPending} onClick={apply}>
          {check.isPending && <span className="loading loading-sm loading-spinner" />}
          Apply
        </button>
      </div>
      {check.error && (
        <p id={errorId} role="alert" className="mt-1 text-sm font-semibold text-error">
          {check.error.message}
        </p>
      )}
    </div>
  );
}
