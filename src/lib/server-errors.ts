import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from './api-client';

/**
 * Shows the server's field errors at the matching inputs. The general message stays visible in the
 * form, because some fields may not have an input.
 */
export function showServerErrors<Values extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<Values>,
  fields: readonly Path<Values>[],
): void {
  if (!(error instanceof ApiError)) return;
  for (const { field, message } of error.details) {
    const known = fields.find((name) => name === field);
    if (known) setError(known, { message });
  }
}
