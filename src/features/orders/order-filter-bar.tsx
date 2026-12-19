import { Search } from 'lucide-react';
import { useState } from 'react';
import { useDebouncedCallback } from '@/lib/use-debounced-callback';
import type { AdminOrderFilters } from './admin-orders-api';
import { PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from './order-status';

const SEARCH_DELAY_MS = 350;

interface OrderFilterBarProps {
  filters: AdminOrderFilters;
  onChange: (changes: Partial<AdminOrderFilters>) => void;
  onClear: () => void;
}

function FilterSelect({
  label,
  allLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  allLabel: string;
  options: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
}) {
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

export function OrderFilterBar({ filters, onChange, onClear }: OrderFilterBarProps) {
  const changeSearch = useDebouncedCallback(
    (search: string) => onChange({ search: search.trim() }),
    SEARCH_DELAY_MS,
  );
  const { search, paymentMethod, paymentStatus, from, to } = filters;

  // On small screens the filters are folded away, unless one of them is in use.
  const [isOpen, setIsOpen] = useState(Boolean(paymentMethod || paymentStatus || from || to));

  // Typing is faster than the URL. When the URL changes for another reason, such as the back
  // button or "Clear filters", the input follows it.
  const [text, setText] = useState(search);
  const [appliedSearch, setAppliedSearch] = useState(search);
  if (search !== appliedSearch) {
    setAppliedSearch(search);
    if (search !== text.trim()) setText(search);
  }

  const hasFilters = Boolean(search || paymentMethod || paymentStatus || from || to);

  return (
    <div role="search" className="flex flex-wrap items-center gap-3">
      <label className="input w-full grow sm:w-72">
        <Search aria-hidden="true" className="size-4" />
        <span className="sr-only">Search orders</span>
        <input
          type="search"
          placeholder="Order number, name, phone or email"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            changeSearch(event.target.value);
          }}
        />
      </label>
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
        <FilterSelect
          label="Payment method"
          allLabel="All methods"
          options={PAYMENT_METHOD_LABELS}
          value={paymentMethod}
          onChange={(value) => onChange({ paymentMethod: value })}
        />
        <FilterSelect
          label="Payment status"
          allLabel="Paid and unpaid"
          options={PAYMENT_STATUS_LABELS}
          value={paymentStatus}
          onChange={(value) => onChange({ paymentStatus: value })}
        />
        <label className="input w-full sm:w-auto">
          <span className="label">From</span>
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => onChange({ from: event.target.value })}
          />
        </label>
        <label className="input w-full sm:w-auto">
          <span className="label">To</span>
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => onChange({ to: event.target.value })}
          />
        </label>
        {hasFilters && (
          <button type="button" className="btn btn-ghost" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
