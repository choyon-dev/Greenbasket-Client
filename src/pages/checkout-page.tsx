import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router';
import { ErrorNotice } from '@/components/error-notice';
import { FormField, TextareaField, ToggleField } from '@/components/form-fields';
import {
  useIsCartMoving,
  usePlaceOrder,
  useQuote,
  useSaveDeliveryDetails,
} from '@/features/checkout/checkout-api';
import {
  checkoutFormSchema,
  getCheckoutDefaults,
  type CheckoutFormValues,
} from '@/features/checkout/checkout-form';
import { AddressPicker } from '@/features/addresses/address-picker';
import { useCart } from '@/features/cart/use-cart';
import { CouponField } from '@/features/checkout/coupon-field';
import { OrderSummary } from '@/features/checkout/order-summary';
import { startPayment } from '@/features/checkout/payment-api';
import { useCurrentUser, type CurrentUser } from '@/features/session/use-current-user';
import { DEFAULT_PAUSED_MESSAGE } from '@/features/store/orders-paused-banner';
import { PageTitle } from '@/features/store/page-title';
import { useStore } from '@/features/store/use-store';
import { ApiError } from '@/lib/api-client';
import { formatTaka } from '@/lib/format';

const WIDTH = 'mx-auto w-full max-w-[86rem] px-4 sm:px-6';
const FORM_ID = 'checkout-form';
/** Problems of the cart that only the cart page can solve. */
const CART_PROBLEMS = new Set(['CART_EMPTY', 'ITEMS_UNAVAILABLE', 'INSUFFICIENT_STOCK']);

/** A real sequence, so the numbers say something. */
function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`step-${number}`} className="flex flex-col gap-5">
      <h2 id={`step-${number}`} className="flex items-center gap-3 text-2xl font-bold">
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-full bg-base-content font-title text-xl text-base-100"
        >
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function PaymentChoice({
  value,
  title,
  text,
  isDisabled = false,
  register,
}: {
  value: CheckoutFormValues['paymentMethod'];
  title: string;
  text: string;
  isDisabled?: boolean;
  register: ReturnType<typeof useForm<CheckoutFormValues>>['register'];
}) {
  return (
    <label
      className={`flex items-start gap-3 rounded-box border-2 border-base-300 p-4 has-checked:border-base-content ${isDisabled ? 'opacity-60' : 'cursor-pointer'}`}
    >
      <input
        type="radio"
        value={value}
        disabled={isDisabled}
        className="radio mt-0.5"
        {...register('paymentMethod')}
      />
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-base-content/75">{text}</span>
      </span>
    </label>
  );
}

function CheckoutForm({ user }: { user: CurrentUser }) {
  const navigate = useNavigate();
  const { data: store } = useStore();
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const isCartMoving = useIsCartMoving();
  const { data: cart } = useCart();
  const isCartEmpty = cart?.items.length === 0;
  const quote = useQuote(couponCode, {
    enabled: !isCartMoving && cart !== undefined && !isCartEmpty,
  });
  const placeOrder = usePlaceOrder();
  const saveDetails = useSaveDeliveryDetails();
  const [isLeaving, setIsLeaving] = useState(false);
  const [changedTotal, setChangedTotal] = useState<number>();
  const { register, handleSubmit, formState, control, setValue } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: getCheckoutDefaults(user),
  });
  const paymentMethod = useWatch({ control, name: 'paymentMethod' });
  const acceptsCash = store?.acceptsCashOnDelivery !== false;

  // Without cash on delivery, the card is the only choice.
  useEffect(() => {
    if (!acceptsCash) setValue('paymentMethod', 'stripe');
  }, [acceptsCash, setValue]);

  if (store && !store.isAcceptingOrders) {
    return (
      <div className="flex max-w-xl flex-col gap-4 py-10">
        <p role="alert" className="rounded-box bg-tint-butter px-4 py-3 font-medium">
          {store.pausedMessage ?? DEFAULT_PAUSED_MESSAGE}
        </p>
        <Link to="/cart" className="btn w-fit">
          Back to the cart
        </Link>
      </div>
    );
  }

  if (
    (isCartEmpty && !isCartMoving) ||
    (quote.error instanceof ApiError && quote.error.code === 'CART_EMPTY')
  ) {
    return <Navigate to="/cart" replace />;
  }
  if (quote.error) {
    const isCartProblem = quote.error instanceof ApiError && CART_PROBLEMS.has(quote.error.code);
    return (
      <div className="flex max-w-xl flex-col gap-4 py-10">
        <ErrorNotice
          error={quote.error}
          onRetry={isCartProblem ? undefined : () => void quote.refetch()}
        />
        {isCartProblem && (
          <Link to="/cart" className="btn w-fit btn-primary">
            Change the cart
          </Link>
        )}
      </div>
    );
  }
  if (!quote.data) {
    return (
      <div role="status" className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <span className="sr-only">Loading your order</span>
        <div className="h-96 skeleton rounded-box" />
        <div className="h-72 skeleton rounded-box" />
      </div>
    );
  }

  const total = quote.data.grandTotal;
  const isCardOffered = store?.isOnlinePaymentEnabled === true;
  const isCard = paymentMethod === 'stripe';
  const canPay = acceptsCash || (isCardOffered && quote.data.canPayOnline);
  const minimum = store?.minimumOrderAmount ?? null;
  const missingForMinimum = minimum === null ? 0 : minimum - quote.data.itemsSubtotal;
  const blocker =
    missingForMinimum > 0
      ? `The smallest order is ${formatTaka(minimum ?? 0)}. Add ${formatTaka(missingForMinimum)} more to the cart.`
      : canPay
        ? null
        : 'This order cannot be paid right now. Please try again later.';
  const isBusy = placeOrder.isPending || isLeaving;

  const onSubmit = async (values: CheckoutFormValues) => {
    setChangedTotal(undefined);
    const { name, phone, addressLine, area, city, note, isSavingAddress } = values;
    try {
      const order = await placeOrder.mutateAsync({
        delivery: { name, phone, addressLine, area, city, note: note || null },
        paymentMethod: values.paymentMethod,
        couponCode,
        expectedTotal: total,
      });
      setIsLeaving(true);
      if (isSavingAddress) {
        // The order stands either way, so a failure here only costs typing next time.
        await saveDetails
          .mutateAsync({ phone, address: { addressLine, area, city } })
          .catch(() => {});
      }
      if (order.paymentMethod === 'stripe') {
        try {
          await startPayment(order.id);
        } catch {
          // The order exists; its page offers to pay again.
          void navigate(`/account/orders/${order.id}`, { replace: true });
        }
        return;
      }
      void navigate(`/account/orders/${order.id}`, { replace: true, state: { isNew: true } });
    } catch (error) {
      setIsLeaving(false);
      // Prices changed while the page was open: show the new total and ask again.
      if (error instanceof ApiError && error.code === 'QUOTE_CHANGED') {
        const { data } = await quote.refetch();
        setChangedTotal(data?.grandTotal);
      }
      if (error instanceof ApiError && error.code === 'COUPON_NOT_VALID') setCouponCode(null);
    }
  };

  const orderError =
    placeOrder.error instanceof ApiError && placeOrder.error.code === 'QUOTE_CHANGED'
      ? null
      : placeOrder.error;

  return (
    <div className="grid gap-8 py-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start lg:gap-12 lg:py-10">
      <form
        id={FORM_ID}
        noValidate
        className="flex flex-col gap-10"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      >
        <Step number={1} title="Delivery">
          <AddressPicker
            onPick={(address) => {
              for (const [field, value] of Object.entries(address)) {
                setValue(field as keyof typeof address, value, { shouldValidate: true });
              }
            }}
          />
          <FormField
            label="Name"
            autoComplete="name"
            error={formState.errors.name?.message}
            {...register('name')}
          />
          <FormField
            label="Mobile number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            hint="The rider calls this number."
            error={formState.errors.phone?.message}
            {...register('phone')}
          />
          <FormField
            label="House, road and number"
            autoComplete="street-address"
            error={formState.errors.addressLine?.message}
            {...register('addressLine')}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Area"
              autoComplete="address-level3"
              error={formState.errors.area?.message}
              {...register('area')}
            />
            <FormField
              label="City"
              autoComplete="address-level2"
              error={formState.errors.city?.message}
              {...register('city')}
            />
          </div>
          <TextareaField
            label="Note for the rider (optional)"
            hint="Such as a landmark or the best time to call."
            error={formState.errors.note?.message}
            {...register('note')}
          />
          <ToggleField
            label="Save as my address"
            hint="Your next order starts with this number and address."
            {...register('isSavingAddress')}
          />
        </Step>

        <Step number={2} title="Payment">
          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">How do you want to pay?</legend>
            {acceptsCash && (
              <PaymentChoice
                value="cod"
                title="Cash on delivery"
                text="Pay the rider when your groceries arrive."
                register={register}
              />
            )}
            {isCardOffered && (
              <PaymentChoice
                value="stripe"
                title="Card"
                text={
                  quote.data.canPayOnline
                    ? 'You pay on the secure page of the payment provider.'
                    : 'Not possible for this total. Please pay on delivery.'
                }
                isDisabled={!quote.data.canPayOnline}
                register={register}
              />
            )}
          </fieldset>
        </Step>

        <Step number={3} title="Coupon">
          <CouponField appliedCode={couponCode} onApply={setCouponCode} />
        </Step>
      </form>

      <div className="lg:sticky lg:top-24">
        <OrderSummary quote={quote.data} isUpdating={quote.isFetching}>
          {changedTotal !== undefined && (
            <p role="alert" className="font-semibold">
              Prices changed while the page was open. The total is now {formatTaka(changedTotal)}.
              Check it, then place the order again.
            </p>
          )}
          {orderError && <ErrorNotice error={orderError} />}
          {blocker && (
            <p role="alert" className="rounded-field bg-tint-butter px-4 py-3 font-medium">
              {blocker}
            </p>
          )}
          <button
            type="submit"
            form={FORM_ID}
            className="btn btn-lg btn-primary"
            disabled={isBusy || quote.isFetching || blocker !== null}
          >
            {isBusy && <span className="loading loading-sm loading-spinner" />}
            {isBusy
              ? 'Placing your order…'
              : isCard
                ? `Pay ${formatTaka(total)} by card`
                : `Place order, ${formatTaka(total)}`}
          </button>
          <p className="text-sm text-base-content/75">
            {isCard
              ? 'The payment page of the provider opens next. Your card details never reach the shop.'
              : `You pay ${formatTaka(total)} when the order arrives.`}
          </p>
        </OrderSummary>
      </div>
    </div>
  );
}

/** For signed-in customers; the route sends guests to sign in and back here. */
export function CheckoutPage() {
  const { data: user } = useCurrentUser();
  return (
    <div className={`${WIDTH} pt-4 pb-16 lg:pt-8 lg:pb-24`}>
      <PageTitle title="Checkout" />
      <h1 className="font-title text-[clamp(3rem,9vw,7rem)] leading-[0.9] font-black">Checkout</h1>
      {user && <CheckoutForm user={user} />}
    </div>
  );
}
