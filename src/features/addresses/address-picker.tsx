import { useSavedAddresses, type SavedAddress } from './addresses-api';

interface AddressPickerProps {
  onPick: (address: Omit<SavedAddress, 'id' | 'label'>) => void;
}

/** Fills the delivery fields with a saved address. Hidden until the customer has saved one. */
export function AddressPicker({ onPick }: AddressPickerProps) {
  const { data: addresses } = useSavedAddresses();
  if (!addresses || addresses.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="font-medium">Deliver to a saved address</p>
      <ul className="flex flex-wrap gap-2">
        {addresses.map(({ id, label, ...address }) => (
          <li key={id}>
            <button
              type="button"
              className="btn btn-sm"
              aria-label={`Use ${label}: ${address.addressLine}, ${address.area}`}
              onClick={() => onPick(address)}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
