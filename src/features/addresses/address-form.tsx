import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Card } from '@/components/card';
import { FormField } from '@/components/form-fields';
import { FormFooter } from '@/components/form-footer';
import { nameSchema, phoneSchema } from '@/lib/form-schemas';
import {
  useAddAddress,
  useChangeAddress,
  type SavedAddress,
  type SavedAddressInput,
} from './addresses-api';

const text = (min: number, max: number, label: string) =>
  z.string().trim().min(min, `Enter the ${label}.`).max(max, `Use at most ${max} characters.`);

const addressFormSchema = z.object({
  label: text(1, 30, 'name of the place, such as Office'),
  name: nameSchema,
  phone: phoneSchema,
  addressLine: text(5, 200, 'house, road and number'),
  area: text(2, 80, 'area'),
  city: text(2, 80, 'city'),
});

const EMPTY: SavedAddressInput = {
  label: '',
  name: '',
  phone: '',
  addressLine: '',
  area: '',
  city: 'Dhaka',
};

interface AddressFormProps {
  /** Missing for a new address. */
  address?: SavedAddress;
  onDone: () => void;
}

export function AddressForm({ address, onDone }: AddressFormProps) {
  const { register, handleSubmit, formState } = useForm<SavedAddressInput>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: address ?? EMPTY,
  });
  const add = useAddAddress(onDone);
  const change = useChangeAddress(address?.id ?? '', onDone);
  const save = address ? change : add;
  const { errors } = formState;

  return (
    <Card title={address ? `Change ${address.label}` : 'New address'}>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => void handleSubmit((values) => save.mutate(values))(event)}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label="Name of the place"
            hint="Such as Office or Parents."
            error={errors.label?.message}
            {...register('label')}
          />
          <FormField
            label="Receiver"
            autoComplete="name"
            error={errors.name?.message}
            {...register('name')}
          />
          <FormField
            label="Mobile number"
            type="tel"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <FormField
            label="House, road and number"
            autoComplete="address-line1"
            error={errors.addressLine?.message}
            {...register('addressLine')}
          />
          <FormField label="Area" error={errors.area?.message} {...register('area')} />
          <FormField
            label="City"
            autoComplete="address-level2"
            error={errors.city?.message}
            {...register('city')}
          />
        </div>
        <FormFooter
          submitLabel={address ? 'Save changes' : 'Save address'}
          pendingLabel="Saving…"
          isPending={save.isPending}
          error={save.error}
        >
          <button type="button" className="btn" onClick={onDone}>
            Cancel
          </button>
        </FormFooter>
      </form>
    </Card>
  );
}
