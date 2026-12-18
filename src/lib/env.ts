import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z.url().transform((value) => value.replace(/\/+$/, '')),
});

/** Public configuration. Fails at startup so a missing variable is not discovered by a customer. */
export const env = envSchema.parse(import.meta.env);
