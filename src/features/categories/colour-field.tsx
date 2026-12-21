import {
  AISLE_COLOUR_NAMES,
  AISLE_COLOURS,
  type AisleColour,
} from '@/features/catalogue/aisle-colour';

interface ColourFieldProps {
  name: string;
  legend?: string;
  /** Shown without a choice. */
  emptyText?: string;
  /** Undefined for a new category. The shop then chooses a colour. */
  value: AisleColour | undefined;
  onChange: (colour: AisleColour) => void;
}

/** One of the colour sets of the shop. Every choice shows its ground and its large word. */
export function ColourField({
  name,
  legend = 'Colour in the shop',
  emptyText = 'Without a choice, the shop takes one for you.',
  value,
  onChange,
}: ColourFieldProps) {
  return (
    <fieldset>
      <legend className="font-medium">{legend}</legend>
      <p className="mt-1 mb-3 text-sm text-base-content/75">
        {value ? AISLE_COLOURS[value] : emptyText}
      </p>
      <div className="grid grid-cols-5 gap-2">
        {AISLE_COLOUR_NAMES.map((colour) => (
          <label
            key={colour}
            data-aisle={colour}
            title={AISLE_COLOURS[colour]}
            className="grid h-12 surface-aisle cursor-pointer place-items-center rounded-field outline-offset-2 outline-base-content has-checked:outline-3 has-focus-visible:outline-3 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name={name}
              aria-label={AISLE_COLOURS[colour]}
              className="sr-only"
              checked={colour === value}
              onChange={() => onChange(colour)}
            />
            <span aria-hidden="true" className="font-title text-2xl font-black text-(--aisle-word)">
              Aa
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
