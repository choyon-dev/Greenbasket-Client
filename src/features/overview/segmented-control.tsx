interface SegmentedControlProps<Value extends string> {
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
  /** For use on the deep green panel. */
  isOnPanel?: boolean;
}

/** A choice of a few options, of which exactly one is active. */
export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  isOnPanel = false,
}: SegmentedControlProps<Value>) {
  const surface = isOnPanel ? 'bg-white/12' : 'bg-base-100';
  const active = isOnPanel
    ? 'aria-pressed:bg-neutral-content aria-pressed:text-neutral'
    : 'aria-pressed:bg-neutral aria-pressed:text-neutral-content';

  return (
    <div role="group" aria-label={label} className={`flex rounded-full p-1 ${surface}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors ${active} ${isOnPanel ? 'focus-visible:outline-leaf' : ''}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
