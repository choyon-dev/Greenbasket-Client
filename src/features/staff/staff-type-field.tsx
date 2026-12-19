import type { StaffType } from './staff-api';

interface StaffTypeFieldProps {
  staffTypes: StaffType[];
  value: string;
  onChange: (value: string) => void;
}

/** The types and their descriptions come from the server. */
export function StaffTypeField({ staffTypes, value, onChange }: StaffTypeFieldProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-medium">Access</legend>
      {staffTypes.map((type) => (
        <label
          key={type.value}
          className="flex cursor-pointer items-start gap-3 rounded-field border border-base-300 p-4 has-checked:border-primary has-checked:bg-tint-mint"
        >
          <input
            type="radio"
            name="staffType"
            className="radio mt-0.5 radio-primary"
            value={type.value}
            checked={value === type.value}
            onChange={() => onChange(type.value)}
          />
          <span>
            <span className="block font-medium">{type.label}</span>
            <span className="block text-sm">{type.description}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
