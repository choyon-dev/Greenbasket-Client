import { useSyncExternalStore } from 'react';

/** Long enough to read two short sentences. */
const VISIBLE_MS = 6_000;

export interface Message {
  id: number;
  text: string;
  /** Read aloud only, because people who see the page notice the change there. */
  isSilent: boolean;
}

let message: Message | null = null;
let nextId = 1;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function set(next: Message | null): void {
  message = next;
  for (const listener of listeners) listener();
}

function publish(text: string, isSilent: boolean): void {
  clearTimeout(timer);
  set({ id: nextId++, text, isSilent });
  timer = setTimeout(hideMessage, VISIBLE_MS);
}

export function hideMessage(): void {
  clearTimeout(timer);
  set(null);
}

/** A short message at the edge of the screen. A newer one replaces it. */
export const showMessage = (text: string) => publish(text, false);

/** Tells people with a screen reader what changed. Never replaces a visible message. */
export function announce(text: string): void {
  if (message && !message.isSilent) return;
  publish(text, true);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMessage(): Message | null {
  return useSyncExternalStore(subscribe, () => message);
}
