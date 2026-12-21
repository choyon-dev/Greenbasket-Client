import { useId, useState } from 'react';
import type { Category } from '@/features/catalogue/catalogue-api';
import { AisleFilter } from './aisle-filter';
import { changeShopFilters, hasAnyFilter, NO_FILTERS, type ShopFilters } from './shop-filters';

interface FilterPanelProps {
  filters: ShopFilters;
  onChange: (filters: ShopFilters) => void;
}

interface FullPanelProps extends FilterPanelProps {
  categories: Category[];
  layout: 'side' | 'sheet';
}

const WHOLE_TAKA = /^\d{1,7}$/;

/** Empty text means no limit. */
function readTaka(text: string): number | undefined | 'wrong' {
  const trimmed = text.trim();
  if (trimmed === '') return undefined;
  return WHOLE_TAKA.test(trimmed) ? Number(trimmed) : 'wrong';
}

function PriceField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
      <div className="mt-1 flex h-11 items-center gap-1 rounded-field bg-base-200 px-3 has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-base-content">
        <span aria-hidden="true">৳</span>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-full w-full min-w-0 bg-transparent tabular-nums outline-none"
        />
      </div>
    </div>
  );
}

/** The price applies with its button, so that typing does not reload the list at every digit. */
function PriceFilter({ filters, onChange }: FilterPanelProps) {
  const errorId = useId();
  const [min, setMin] = useState(filters.minPrice?.toString() ?? '');
  const [max, setMax] = useState(filters.maxPrice?.toString() ?? '');
  const [hasError, setHasError] = useState(false);

  return (
    <form
      aria-describedby={hasError ? errorId : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        const minPrice = readTaka(min);
        const maxPrice = readTaka(max);
        if (minPrice === 'wrong' || maxPrice === 'wrong') {
          setHasError(true);
          return;
        }
        setHasError(false);
        onChange(changeShopFilters(filters, { minPrice, maxPrice }));
      }}
    >
      <fieldset>
        <legend className="font-bold">Price</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <PriceField label="From" value={min} onChange={setMin} />
          <PriceField label="To" value={max} onChange={setMax} />
        </div>
      </fieldset>
      {hasError && (
        <p id={errorId} role="alert" className="mt-2 text-sm font-semibold text-error">
          Enter whole taka, such as 50.
        </p>
      )}
      <button type="submit" className="btn mt-3 w-full">
        Apply price
      </button>
    </form>
  );
}

function Toggle({
  label,
  isOn,
  onChange,
}: {
  label: string;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 font-semibold">
      {label}
      {/*
        Not tied to the address directly: the address changes a moment after the tap, and a box
        tied to it would jump back for that moment. A new address makes a new box.
      */}
      <input
        key={String(isOn)}
        type="checkbox"
        defaultChecked={isOn}
        onChange={(event) => onChange(event.target.checked)}
        className="toggle"
      />
    </label>
  );
}

/** Aisle, price, stock and offer: on the side on a computer, in a sheet on a phone. */
export function FilterPanel({ filters, onChange, categories, layout }: FullPanelProps) {
  return (
    <div className="flex flex-col gap-6">
      {categories.length > 0 && (
        <AisleFilter
          categories={categories}
          filters={filters}
          layout={layout === 'side' ? 'list' : 'chips'}
        />
      )}
      {/* A new form when the address changes, so that it shows the prices in use. */}
      <PriceFilter
        key={`${filters.minPrice}-${filters.maxPrice}`}
        filters={filters}
        onChange={onChange}
      />
      <div className="flex flex-col">
        <Toggle
          label="In stock only"
          isOn={filters.inStock}
          onChange={(inStock) => onChange(changeShopFilters(filters, { inStock }))}
        />
        <Toggle
          label="On offer only"
          isOn={filters.discounted}
          onChange={(discounted) => onChange(changeShopFilters(filters, { discounted }))}
        />
      </div>
      {hasAnyFilter(filters) && (
        <button
          type="button"
          className="btn btn-ghost justify-start px-0 underline underline-offset-4"
          onClick={() => onChange(changeShopFilters(filters, NO_FILTERS))}
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}
