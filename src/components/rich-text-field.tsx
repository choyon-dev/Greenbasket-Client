import { Bold, Heading2, Link2, List, type LucideIcon } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { RichText } from './rich-text';
import { SegmentedControl } from './segmented-control';

interface Format {
  label: string;
  Icon: LucideIcon;
  before: string;
  after: string;
  /** Used when nothing is selected. */
  example: string;
  /** Formats that must start at the beginning of a line. */
  isBlock?: boolean;
}

const FORMATS: Format[] = [
  { label: 'Heading', Icon: Heading2, before: '## ', after: '', example: 'Heading', isBlock: true },
  { label: 'Bold', Icon: Bold, before: '**', after: '**', example: 'bold text' },
  { label: 'List', Icon: List, before: '- ', after: '', example: 'First point', isBlock: true },
  { label: 'Link', Icon: Link2, before: '[', after: '](https://)', example: 'link text' },
];

/** Puts the format around the selected part of the text. */
function applyFormat(text: string, start: number, end: number, format: Format) {
  const { before, after, example, isBlock } = format;
  const selected = text.slice(start, end) || example;
  const lineBreak = isBlock && start > 0 && text[start - 1] !== '\n' ? '\n' : '';
  const prefix = text.slice(0, start) + lineBreak + before;
  return {
    text: prefix + selected + after + text.slice(end),
    selectionStart: prefix.length,
    selectionEnd: prefix.length + selected.length,
  };
}

const VIEWS = [
  { value: 'write', label: 'Write' },
  { value: 'preview', label: 'Preview' },
] as const;

interface RichTextFieldProps {
  label: string;
  hint?: string;
  error?: string;
  rows?: number;
  value: string;
  onChange: (value: string) => void;
}

/** A text with headings, lists and links, and a preview of what customers will see. */
export function RichTextField({
  label,
  hint,
  error,
  rows = 8,
  value,
  onChange,
}: RichTextFieldProps) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [view, setView] = useState<'write' | 'preview'>('write');
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');

  function format(choice: Format) {
    const textarea = ref.current;
    if (!textarea) return;
    const result = applyFormat(value, textarea.selectionStart, textarea.selectionEnd, choice);
    onChange(result.text);
    // After the new text is on the page, so that the person can type over the example.
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(result.selectionStart, result.selectionEnd);
    });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label={`Format of ${label}`} className="flex gap-1">
          {FORMATS.map((choice) => (
            <button
              key={choice.label}
              type="button"
              aria-label={choice.label}
              title={choice.label}
              disabled={view === 'preview'}
              className="btn btn-square btn-ghost btn-sm"
              onClick={() => format(choice)}
            >
              <choice.Icon aria-hidden="true" className="size-4" />
            </button>
          ))}
        </div>
        <SegmentedControl
          label={`View of ${label}`}
          options={[...VIEWS]}
          value={view}
          onChange={setView}
        />
      </div>
      {/* Hidden instead of removed, so that the label and the selection stay. */}
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        hidden={view === 'preview'}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`textarea w-full ${error ? 'textarea-error' : ''}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {view === 'preview' && (
        <div
          role="region"
          aria-label={`Preview of ${label}`}
          className="rounded-field border border-base-300 p-4"
        >
          {value.trim() ? <RichText>{value}</RichText> : <p>There is no text yet.</p>}
        </div>
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-base-content/75">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}
