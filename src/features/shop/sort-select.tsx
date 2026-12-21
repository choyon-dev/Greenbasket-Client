import { useId } from 'react';
import { SORT_OPTIONS, type Sort } from './shop-filters';

export function SortSelect({ sort, onChange }: { sort: Sort; onChange: (sort: Sort) => void }) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-sm font-semibold max-sm:sr-only">
        Sort by
      </label>
      <select
        id={id}
        value={sort}
        onChange={(event) => {
          const option = SORT_OPTIONS.find(({ value }) => value === event.target.value);
          if (option) onChange(option.value);
        }}
        className="select h-11 w-auto rounded-field bg-base-200"
      >
        {SORT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
