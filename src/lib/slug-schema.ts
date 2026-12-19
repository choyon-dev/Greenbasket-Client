import { z } from 'zod';

/** Empty means that the server creates it from the name. */
export const optionalSlugSchema = z
  .string()
  .trim()
  .max(180)
  .regex(
    /^(?:[\p{Ll}\p{Lo}\p{M}\p{N}]+(?:-[\p{Ll}\p{Lo}\p{M}\p{N}]+)*)?$/u,
    'Use lowercase letters, numbers and single hyphens.',
  )
  .transform((slug) => slug || undefined);
