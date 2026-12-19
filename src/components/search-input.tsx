import { Search } from 'lucide-react';
import { useState } from 'react';
import { useDebouncedCallback } from '@/lib/use-debounced-callback';

const SEARCH_DELAY_MS = 350;

interface SearchInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

/** Reports the text after a short pause, so that not every letter starts a request. */
export function SearchInput({ label, placeholder, value, onChange }: SearchInputProps) {
  const reportChange = useDebouncedCallback(
    (text: string) => onChange(text.trim()),
    SEARCH_DELAY_MS,
  );

  // Typing is ahead of the applied value. When that value changes for another reason, such as the
  // back button or "Clear filters", the input follows it.
  const [text, setText] = useState(value);
  const [appliedValue, setAppliedValue] = useState(value);
  if (value !== appliedValue) {
    setAppliedValue(value);
    if (value !== text.trim()) setText(value);
  }

  return (
    <label className="input w-full grow sm:w-72">
      <Search aria-hidden="true" className="size-4" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        placeholder={placeholder}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          reportChange(event.target.value);
        }}
      />
    </label>
  );
}
