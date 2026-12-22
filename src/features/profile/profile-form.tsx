import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Card } from '@/components/card';
import { FormFooter } from '@/components/form-footer';
import { FormField } from '@/components/form-fields';
import { PhotoUpload } from './photo-upload';
import {
  currentUserQuery,
  currentUserSchema,
  type CurrentUser,
} from '@/features/session/use-current-user';
import { apiRequest } from '@/lib/api-client';
import { emptyToNull, httpsUrlSchema, nameSchema, phoneSchema } from '@/lib/form-schemas';

const ADDRESS_FIELDS = ['addressLine', 'area', 'city'] as const;
const MIN_LENGTHS = { addressLine: 5, area: 2, city: 2 } as const;

const profileSchema = z
  .object({
    name: nameSchema,
    phone: emptyToNull(phoneSchema),
    photoUrl: emptyToNull(httpsUrlSchema),
    address: z
      .object({
        addressLine: z.string().trim().max(200),
        area: z.string().trim().max(80),
        city: z.string().trim().max(80),
      })
      .superRefine((address, context) => {
        // An address is complete or completely empty.
        if (ADDRESS_FIELDS.every((field) => address[field] === '')) return;
        for (const field of ADDRESS_FIELDS) {
          if (address[field].length < MIN_LENGTHS[field]) {
            context.addIssue({
              code: 'custom',
              path: [field],
              message: 'Fill in the complete address, or clear it.',
            });
          }
        }
      }),
  })
  .transform(({ address, ...values }) => ({
    ...values,
    address: address.addressLine === '' ? null : address,
  }));

type FormInput = z.input<typeof profileSchema>;
type FormValues = z.output<typeof profileSchema>;

function getDefaults(user: CurrentUser): FormInput {
  return {
    name: user.name,
    phone: user.phone ?? '',
    photoUrl: user.photoUrl ?? '',
    address: user.address ?? { addressLine: '', area: '', city: '' },
  };
}

export function ProfileForm({ user }: { user: CurrentUser }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, resetField, formState } = useForm<
    FormInput,
    unknown,
    FormValues
  >({
    resolver: zodResolver(profileSchema),
    defaultValues: getDefaults(user),
  });
  const { errors, isDirty } = formState;

  const save = useMutation({
    mutationFn: (body: FormValues) =>
      apiRequest('/me', { method: 'PATCH', body, schema: currentUserSchema }),
    onSuccess: (saved) => {
      queryClient.setQueryData(currentUserQuery.queryKey, saved);
      reset(getDefaults(saved));
    },
  });

  return (
    <Card title="Your details">
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => void handleSubmit((values) => save.mutate(values))(event)}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Full name"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />
          <FormField
            label="Phone"
            type="tel"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <PhotoUpload
            user={user}
            onUploaded={(url) => resetField('photoUrl', { defaultValue: url })}
          />
          <div className="sm:col-span-2">
            <FormField
              label="Picture (optional)"
              type="url"
              hint="The address of an image that is already online."
              error={errors.photoUrl?.message}
              {...register('photoUrl')}
            />
          </div>
          {/* The administrator does not receive deliveries. */}
          {user.role === 'customer' && (
            <>
              <div className="sm:col-span-2">
                <FormField
                  label="House and road"
                  autoComplete="street-address"
                  hint="Saves time when you order."
                  error={errors.address?.addressLine?.message}
                  {...register('address.addressLine')}
                />
              </div>
              <FormField
                label="Area"
                autoComplete="address-level3"
                error={errors.address?.area?.message}
                {...register('address.area')}
              />
              <FormField
                label="City"
                autoComplete="address-level2"
                error={errors.address?.city?.message}
                {...register('address.city')}
              />
            </>
          )}
        </div>
        <FormFooter
          submitLabel="Save details"
          pendingLabel="Saving…"
          isPending={save.isPending}
          error={save.error}
          successMessage={save.isSuccess && !isDirty && 'Details saved'}
        />
      </form>
    </Card>
  );
}
