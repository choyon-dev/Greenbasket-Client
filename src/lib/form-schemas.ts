import { z } from 'zod';
import { PAISA_PER_TAKA } from './format';

/** Text such as "120" or "120.50" in taka, converted to whole paisa. */
export const takaSchema = z
  .string()
  .trim()
  .regex(/^\d{1,7}(\.\d{1,2})?$/, 'Enter an amount such as 120 or 120.50.')
  .transform((text) => Math.round(Number(text) * PAISA_PER_TAKA));

/** The opposite direction, for the starting value of a form. */
export function toTakaText(paisa: number | null | undefined): string {
  return paisa === null || paisa === undefined ? '' : String(paisa / PAISA_PER_TAKA);
}

export const wholeNumberSchema = z
  .string()
  .trim()
  .regex(/^\d{1,6}$/, 'Enter a whole number.')
  .transform(Number);

/** An empty input means "no value", which the server stores as null. */
export function emptyToNull<Schema extends z.ZodType<unknown, string>>(schema: Schema) {
  return z
    .string()
    .trim()
    .transform((text, context): z.output<Schema> | null => {
      if (text === '') return null;
      const result = schema.safeParse(text);
      if (result.success) return result.data;
      for (const issue of result.error.issues) context.addIssue(issue.message);
      return z.NEVER;
    });
}

export const nameSchema = z.string().trim().min(2, 'Enter at least 2 characters.').max(80);

export const emailSchema = z.email('Enter a valid email address.').max(254);

/** The same rules as on the server, so that people see a problem before they send the form. */
export const newPasswordSchema = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(128, 'Use at most 128 characters.')
  .regex(/[A-Z]/, 'Include an uppercase letter.')
  .regex(/[a-z]/, 'Include a lowercase letter.')
  .regex(/\d/, 'Include a number.');

export const PASSWORD_HINT = 'At least 8 characters, with uppercase, lowercase and a number.';

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Enter a mobile number such as 01712345678.');

export const httpsUrlSchema = z
  .url({ protocol: /^https$/, error: 'Enter an address that starts with https://' })
  .max(500);
