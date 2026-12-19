import { createAuthClient } from 'better-auth/react';

/** Talks to /api/auth at the address of the shop. The session itself is in an HttpOnly cookie. */
export const authClient = createAuthClient();

interface AuthFailure {
  status: number;
  code?: string;
  message?: string;
}

/** Clearer words for failures that people meet in normal use. */
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'The email or password is not correct.',
  INVALID_PASSWORD: 'The current password is not correct.',
  // Does not confirm that the email has an account.
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    'We could not create this account. If you already have one, sign in or reset your password.',
  CREDENTIAL_ACCOUNT_NOT_FOUND:
    'This account has no password yet, because it signs in with Google. Use "Forgot password" on the login page to set one.',
  INVALID_TOKEN: 'This link is no longer valid. Ask for a new one.',
};

/** Better Auth returns failures as values. This turns them into errors, as our own API does. */
export function throwAuthError(failure: AuthFailure | null): void {
  if (!failure) return;
  if (failure.status === 429) throw new Error('Too many attempts. Please wait and try again.');
  if (failure.status >= 500 || failure.status === 0) {
    throw new Error('We could not reach the store. Please try again.');
  }
  throw new Error(
    MESSAGES[failure.code ?? ''] ?? failure.message ?? 'Something went wrong. Please try again.',
  );
}
