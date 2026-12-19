import { FormField } from '@/components/form-fields';
import { ApiError } from '@/lib/api-client';

interface PasswordConfirmationProps {
  value: string;
  error: Error | null;
  onChange: (value: string) => void;
}

/** Changes of access need the password of the owner again. */
export function PasswordConfirmation({ value, error, onChange }: PasswordConfirmationProps) {
  const isWrong = error instanceof ApiError && error.code === 'WRONG_PASSWORD';
  return (
    <div className="border-t border-base-300 pt-6">
      <FormField
        label="Your password"
        type="password"
        autoComplete="current-password"
        hint="Asked for every change of access."
        error={isWrong ? error.message : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
