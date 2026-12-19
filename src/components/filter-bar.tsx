import { useState, type ReactNode } from 'react';

interface FilterBarProps {
  search: ReactNode;
  /** True when a filter or the search is in use. */
  hasFilters: boolean;
  onClear: () => void;
  /** The filters. Left out for lists that have only a search. */
  children?: ReactNode;
}

/** The search is always visible. On small screens the filters are folded away until needed. */
export function FilterBar({ search, hasFilters, onClear, children }: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div role="search" className="flex flex-wrap items-center gap-3">
      {search}
      {children && (
        <>
          <button
            type="button"
            aria-expanded={isOpen}
            className="btn w-full sm:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? 'Hide filters' : 'Show filters'}
          </button>
          <div
            className={`${isOpen ? 'flex' : 'hidden'} w-full flex-wrap items-center gap-3 sm:flex sm:w-auto`}
          >
            {children}
          </div>
        </>
      )}
      {hasFilters && (
        <button type="button" className="btn btn-ghost" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  );
}

interface FilterSelectProps {
  label: string;
  /** Text of the choice that does not filter. */
  allLabel: string;
  options: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
}

export function FilterSelect({ label, allLabel, options, value, onChange }: FilterSelectProps) {
  return (
    <select
      aria-label={label}
      className="select w-full sm:w-auto"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{allLabel}</option>
      {Object.entries(options).map(([option, text]) => (
        <option key={option} value={option}>
          {text}
        </option>
      ))}
    </select>
  );
}
