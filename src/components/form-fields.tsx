import { useId, type ComponentProps, type ReactNode } from 'react';

interface FieldTexts {
  label: string;
  hint?: string;
  error?: string;
}

interface FieldFrameProps extends FieldTexts {
  children: (attributes: {
    id: string;
    'aria-invalid'?: true;
    'aria-describedby'?: string;
  }) => ReactNode;
}

/** Connects the label, hint and error with the control, also for screen readers. */
function FieldFrame({ label, hint, error, children }: FieldFrameProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
      })}
      {hint && (
        <p id={hintId} className="text-sm text-base-content/75">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormField({
  label,
  hint,
  error,
  ...inputProps
}: FieldTexts & ComponentProps<'input'>) {
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      {(attributes) => (
        <input
          className={`input w-full ${error ? 'input-error' : ''}`}
          {...attributes}
          {...inputProps}
        />
      )}
    </FieldFrame>
  );
}

/** An amount in taka. The form converts it to the paisa that the server uses. */
export function TakaField({
  label,
  hint,
  error,
  ...inputProps
}: FieldTexts & ComponentProps<'input'>) {
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      {(attributes) => (
        <div className={`input w-full ${error ? 'input-error' : ''}`}>
          <span aria-hidden="true">৳</span>
          <input inputMode="decimal" autoComplete="off" {...attributes} {...inputProps} />
        </div>
      )}
    </FieldFrame>
  );
}

export function TextareaField({
  label,
  hint,
  error,
  ...textareaProps
}: FieldTexts & ComponentProps<'textarea'>) {
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      {(attributes) => (
        <textarea
          rows={3}
          className={`textarea w-full ${error ? 'textarea-error' : ''}`}
          {...attributes}
          {...textareaProps}
        />
      )}
    </FieldFrame>
  );
}

export function SelectField({
  label,
  hint,
  error,
  children,
  ...selectProps
}: FieldTexts & ComponentProps<'select'>) {
  return (
    <FieldFrame label={label} hint={hint} error={error}>
      {(attributes) => (
        <select
          className={`select w-full ${error ? 'select-error' : ''}`}
          {...attributes}
          {...selectProps}
        >
          {children}
        </select>
      )}
    </FieldFrame>
  );
}

interface ToggleFieldProps extends ComponentProps<'input'> {
  label: string;
  hint: ReactNode;
}

export function ToggleField({ label, hint, ...inputProps }: ToggleFieldProps) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        role="switch"
        aria-describedby={`${id}-hint`}
        className="toggle mt-0.5 toggle-primary"
        {...inputProps}
      />
      <div>
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <p id={`${id}-hint`} className="text-sm text-base-content/75">
          {hint}
        </p>
      </div>
    </div>
  );
}
