import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { z } from 'zod';
import { Card } from '@/components/card';
import { FormFooter } from '@/components/form-footer';
import { FormField, TakaField, TextareaField, ToggleField } from '@/components/form-fields';
import { aisleColourSchema } from '@/features/catalogue/aisle-colour';
import { ColourField } from '@/features/categories/colour-field';
import { SingleImageField } from '@/features/uploads/image-picker';
import {
  emailSchema,
  emptyToNull,
  httpsUrlSchema,
  nameSchema,
  takaSchema,
  toTakaText,
  wholeNumberSchema,
} from '@/lib/form-schemas';
import { useSaveSettings, type StoreSettings } from './settings-api';

const MAX_SOCIAL_LINKS = 10;

const optionalText = (max: number) => emptyToNull(z.string().max(max));

const settingsFormSchema = z.object({
  storeName: nameSchema,
  shortDescription: optionalText(200),
  logoUrl: z.string().nullable(),
  brandColour: aisleColourSchema,
  contact: z.object({
    email: emptyToNull(emailSchema),
    phone: optionalText(30),
    address: optionalText(300),
  }),
  businessHours: optionalText(200),
  supportInfo: optionalText(1000),
  socialLinks: z.array(
    z.object({ label: z.string().trim().min(1, 'Enter a name.').max(30), url: httpsUrlSchema }),
  ),
  deliveryCharge: takaSchema,
  freeDeliveryThreshold: emptyToNull(
    takaSchema.refine((paisa) => paisa > 0, 'Enter an amount above zero, or leave it empty.'),
  ),
  deliveryAreas: z.string().transform((text) => [
    ...new Set(
      text
        .split(/[\n,]/)
        .map((area) => area.trim())
        .filter(Boolean),
    ),
  ]),
  deliveryNote: optionalText(500),
  isAcceptingOrders: z.boolean(),
  pausedMessage: optionalText(300),
  acceptsCashOnDelivery: z.boolean(),
  acceptsCardPayment: z.boolean(),
  minimumOrderAmount: emptyToNull(
    takaSchema.refine((paisa) => paisa > 0, 'Enter an amount above zero, or leave it empty.'),
  ),
  defaultLowStockThreshold: wholeNumberSchema,
  notificationEmail: emptyToNull(emailSchema),
});

type FormInput = z.input<typeof settingsFormSchema>;
type FormValues = z.output<typeof settingsFormSchema>;

function getDefaults(settings: StoreSettings): FormInput {
  const { contact } = settings;
  return {
    storeName: settings.storeName,
    shortDescription: settings.shortDescription ?? '',
    logoUrl: settings.logoUrl,
    brandColour: settings.brandColour,
    contact: {
      email: contact.email ?? '',
      phone: contact.phone ?? '',
      address: contact.address ?? '',
    },
    businessHours: settings.businessHours ?? '',
    supportInfo: settings.supportInfo ?? '',
    socialLinks: settings.socialLinks,
    deliveryCharge: toTakaText(settings.deliveryCharge),
    freeDeliveryThreshold: toTakaText(settings.freeDeliveryThreshold),
    deliveryAreas: settings.deliveryAreas.join('\n'),
    deliveryNote: settings.deliveryNote ?? '',
    isAcceptingOrders: settings.isAcceptingOrders,
    pausedMessage: settings.pausedMessage ?? '',
    acceptsCashOnDelivery: settings.acceptsCashOnDelivery,
    acceptsCardPayment: settings.acceptsCardPayment,
    minimumOrderAmount: toTakaText(settings.minimumOrderAmount),
    defaultLowStockThreshold: String(settings.defaultLowStockThreshold),
    notificationEmail: settings.notificationEmail ?? '',
  };
}

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const { register, control, handleSubmit, reset, formState } = useForm<
    FormInput,
    unknown,
    FormValues
  >({ resolver: zodResolver(settingsFormSchema), defaultValues: getDefaults(settings) });
  const { errors, isDirty } = formState;
  const socialLinks = useFieldArray({ control, name: 'socialLinks' });
  const save = useSaveSettings((saved) => reset(getDefaults(saved)));

  return (
    <form
      noValidate
      className="flex max-w-3xl flex-col gap-6"
      onSubmit={(event) => void handleSubmit((values) => save.mutate(values))(event)}
    >
      <Card title="Store" description="Shown in the shop, in the browser tab and in emails.">
        <div className="flex flex-col gap-5">
          <FormField
            label="Store name"
            error={errors.storeName?.message}
            {...register('storeName')}
          />
          <FormField
            label="Short description"
            hint="One sentence for the foot of the page and for search engines."
            error={errors.shortDescription?.message}
            {...register('shortDescription')}
          />
          <Controller
            control={control}
            name="logoUrl"
            render={({ field }) => (
              <SingleImageField label="Logo" value={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            control={control}
            name="brandColour"
            render={({ field }) => (
              <ColourField
                name={field.name}
                legend="Brand colour"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
      </Card>

      <Card
        title="Contact"
        description="Customers see only what you fill in. Enter real details, not examples."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Email"
            type="email"
            error={errors.contact?.email?.message}
            {...register('contact.email')}
          />
          <FormField
            label="Phone"
            type="tel"
            error={errors.contact?.phone?.message}
            {...register('contact.phone')}
          />
          <div className="sm:col-span-2">
            <FormField
              label="Address"
              error={errors.contact?.address?.message}
              {...register('contact.address')}
            />
          </div>
          <FormField
            label="Opening hours"
            error={errors.businessHours?.message}
            {...register('businessHours')}
          />
          <div className="sm:col-span-2">
            <TextareaField
              label="Help for customers"
              hint="For example how to ask for a refund."
              error={errors.supportInfo?.message}
              {...register('supportInfo')}
            />
          </div>
        </div>
      </Card>

      <Card title="Social media">
        <div className="flex flex-col gap-4">
          {socialLinks.fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3">
              <div className="grid flex-1 gap-3 sm:grid-cols-[10rem_1fr]">
                <FormField
                  label="Name"
                  error={errors.socialLinks?.[index]?.label?.message}
                  {...register(`socialLinks.${index}.label`)}
                />
                <FormField
                  label="Link"
                  type="url"
                  error={errors.socialLinks?.[index]?.url?.message}
                  {...register(`socialLinks.${index}.url`)}
                />
              </div>
              <button
                type="button"
                aria-label={`Remove link ${index + 1}`}
                className="btn mt-7.5 btn-circle btn-ghost"
                onClick={() => socialLinks.remove(index)}
              >
                <Trash2 aria-hidden="true" className="size-5" />
              </button>
            </div>
          ))}
          {socialLinks.fields.length < MAX_SOCIAL_LINKS && (
            <button
              type="button"
              className="btn self-start"
              onClick={() => socialLinks.append({ label: '', url: '' })}
            >
              <Plus aria-hidden="true" className="size-5" />
              Add link
            </button>
          )}
        </div>
      </Card>

      <Card title="Delivery">
        <div className="grid gap-5 sm:grid-cols-2">
          <TakaField
            label="Delivery charge"
            error={errors.deliveryCharge?.message}
            {...register('deliveryCharge')}
          />
          <TakaField
            label="Free delivery from"
            hint="Leave it empty to always charge for delivery."
            error={errors.freeDeliveryThreshold?.message}
            {...register('freeDeliveryThreshold')}
          />
          <TextareaField
            label="Delivery areas"
            hint="One per line. Orders from other areas are refused. Leave it empty to deliver everywhere."
            error={errors.deliveryAreas?.message}
            {...register('deliveryAreas')}
          />
          <TextareaField
            label="Note about delivery"
            error={errors.deliveryNote?.message}
            {...register('deliveryNote')}
          />
        </div>
      </Card>

      <Card
        title="Orders and payment"
        description="Keep at least one way to pay switched on. To stop all orders, use the first switch."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <ToggleField
            label="Take new orders"
            hint="Switch it off for a holiday. Visitors can still browse."
            {...register('isAcceptingOrders')}
          />
          <TextareaField
            label="Message while orders are paused"
            hint="Leave it empty for a general message."
            error={errors.pausedMessage?.message}
            {...register('pausedMessage')}
          />
          <ToggleField
            label="Accept cash on delivery"
            hint="Without it, customers can only pay by card."
            {...register('acceptsCashOnDelivery')}
          />
          <ToggleField
            label="Accept card payment"
            hint={
              settings.isCardPaymentConnected ? (
                'Customers pay on the secure Stripe page. Your keys stay saved while it is off.'
              ) : (
                <>
                  Needs Stripe.{' '}
                  <Link to="/admin/integrations?open=stripe" className="link font-medium">
                    Connect Stripe
                  </Link>{' '}
                  under Integrations first.
                </>
              )
            }
            disabled={!settings.isCardPaymentConnected}
            {...register('acceptsCardPayment')}
          />
          <TakaField
            label="Smallest order"
            hint="For the products, before coupons. Leave it empty for no minimum."
            error={errors.minimumOrderAmount?.message}
            {...register('minimumOrderAmount')}
          />
        </div>
      </Card>

      <Card title="Stock and currency">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Low stock from"
            inputMode="numeric"
            hint="Used for new products without their own value."
            error={errors.defaultLowStockThreshold?.message}
            {...register('defaultLowStockThreshold')}
          />
          <FormField
            label="Send stock warnings to"
            type="email"
            hint="Leave it empty for no emails. Only staff see this address."
            error={errors.notificationEmail?.message}
            {...register('notificationEmail')}
          />
          <FormField
            label="Currency"
            value={settings.currency}
            readOnly
            hint="The store uses one currency."
          />
        </div>
      </Card>

      <FormFooter
        submitLabel="Save settings"
        pendingLabel="Saving…"
        isPending={save.isPending}
        error={save.error}
        successMessage={save.isSuccess && !isDirty && 'Settings saved'}
      />
    </form>
  );
}
