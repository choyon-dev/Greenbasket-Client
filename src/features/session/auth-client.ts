import { createAuthClient } from 'better-auth/react';

/** Talks to /api/auth at the address of the shop. The session itself is in an HttpOnly cookie. */
export const authClient = createAuthClient();

/** Better Auth returns failures as values. This turns them into errors, as our own API does. */
export function throwAuthError(error: { status: number; message?: string } | null): void {
  if (!error) return;
  if (error.status === 429) throw new Error('Too many attempts. Please wait and try again.');
  if (error.status >= 500 || error.status === 0) {
    throw new Error('We could not reach the store. Please try again.');
  }
  throw new Error(error.message ?? 'Something went wrong. Please try again.');
}
