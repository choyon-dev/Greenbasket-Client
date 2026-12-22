import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { ErrorNotice } from '@/components/error-notice';
import { PageHeader } from '@/components/page-header';
import { AddressForm } from '@/features/addresses/address-form';
import {
  MAX_SAVED_ADDRESSES,
  useMakeDefaultAddress,
  useRemoveAddress,
  useSavedAddresses,
  type SavedAddress,
} from '@/features/addresses/addresses-api';
import { useCurrentUser } from '@/features/session/use-current-user';

function describe({
  addressLine,
  area,
  city,
}: Pick<SavedAddress, 'addressLine' | 'area' | 'city'>) {
  return [addressLine, area, city].join(', ');
}

/** The address of the profile, which every order starts with, and up to five more. */
export function AddressesPage() {
  const { data: user } = useCurrentUser();
  const { data: addresses, error, refetch } = useSavedAddresses();
  const [editing, setEditing] = useState<SavedAddress | 'new' | null>(null);
  const remove = useRemoveAddress();
  const makeDefault = useMakeDefaultAddress();
  const actionError = remove.error ?? makeDefault.error;
  const canAdd = (addresses?.length ?? 0) < MAX_SAVED_ADDRESSES;

  return (
    <>
      <PageHeader
        title="Addresses"
        action={
          canAdd &&
          editing === null && (
            <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
              Add an address
            </button>
          )
        }
      />
      <section aria-labelledby="default-address" className="rounded-box bg-base-100 p-5 sm:p-6">
        <h2 id="default-address" className="font-semibold">
          Default address
        </h2>
        <p className="mt-1 text-base-content/75">
          {user?.address
            ? `${describe(user.address)}${user.phone ? `, ${user.phone}` : ''}`
            : 'None yet. Your first order saves one, or choose one below.'}
        </p>
      </section>

      {editing !== null && (
        <AddressForm
          key={editing === 'new' ? 'new' : editing.id}
          address={editing === 'new' ? undefined : editing}
          onDone={() => setEditing(null)}
        />
      )}
      {actionError && <ErrorNotice error={actionError} />}

      {error ? (
        <ErrorNotice error={error} onRetry={() => void refetch()} />
      ) : !addresses ? (
        <div role="status" className="h-32 skeleton rounded-box">
          <span className="sr-only">Loading your addresses</span>
        </div>
      ) : addresses.length === 0 ? (
        <p className="text-base-content/75">
          Save the addresses that you order to often, such as the office, and choose one at
          checkout.
        </p>
      ) : (
        <ul aria-label="Saved addresses" className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <li key={address.id} className="flex flex-col gap-3 rounded-box bg-base-100 p-5">
              <div className="flex items-start gap-3">
                <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                <div className="min-w-0">
                  <h2 className="font-semibold">{address.label}</h2>
                  <p className="text-base-content/75">
                    {address.name}, {address.phone}
                  </p>
                  <p className="text-base-content/75">{describe(address)}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={makeDefault.isPending}
                  aria-label={`Make default: ${address.label}`}
                  onClick={() => makeDefault.mutate(address.id)}
                >
                  Make default
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setEditing(address)}>
                  Change<span className="sr-only"> {address.label}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm text-error"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate(address.id)}
                >
                  Remove<span className="sr-only"> {address.label}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
