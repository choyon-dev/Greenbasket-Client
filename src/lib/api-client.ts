import { z } from 'zod';

/**
 * Same address as the shop, so the session cookie is first-party. Vite forwards these requests in
 * development, and Vercel in production.
 */
const API_BASE = '/api';

/** A sleeping free-tier server can need close to a minute to answer its first request. */
const REQUEST_TIMEOUT_MS = 70_000;

const successBodySchema = z.object({ data: z.unknown() });

const errorBodySchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.object({ field: z.string(), message: z.string() })).default([]),
  }),
});

type ErrorDetails = z.infer<typeof errorBodySchema>['error']['details'];

export class ApiError extends Error {
  constructor(
    /** HTTP status, or 0 when no response arrived. */
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: ErrorDetails = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

interface RequestOptions<Data> {
  /** Describes the expected `data` value of the response. */
  schema: z.ZodType<Data>;
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

/** Calls the API, checks the response shape and turns every failure into an `ApiError`. */
export async function apiRequest<Data>(
  path: `/${string}`,
  { schema, method = 'GET', body, signal }: RequestOptions<Data>,
): Promise<Data> {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    // The caller cancelled on purpose, so this is not a failure to report.
    if (signal?.aborted) throw error;
    throw new ApiError(0, 'NETWORK_ERROR', 'We could not reach the store. Please try again.');
  }

  const responseBody = await readJson(response);

  if (!response.ok) {
    const parsed = errorBodySchema.safeParse(responseBody);
    if (parsed.success) {
      const { code, message, details } = parsed.data.error;
      throw new ApiError(response.status, code, message, details);
    }
    throw new ApiError(response.status, 'UNKNOWN_ERROR', 'Something went wrong. Please try again.');
  }

  const envelope = successBodySchema.safeParse(responseBody);
  const parsed = schema.safeParse(envelope.data?.data);
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      'INVALID_RESPONSE',
      'The store sent an unexpected response.',
    );
  }
  return parsed.data;
}
