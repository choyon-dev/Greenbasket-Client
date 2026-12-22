import { z } from 'zod';

/**
 * Same address as the shop, so the session cookie is first-party. Vite forwards these requests in
 * development, and Vercel in production.
 */
const API_BASE = '/api';

/** A sleeping free-tier server can need close to a minute to answer its first request. */
const REQUEST_TIMEOUT_MS = 70_000;

const successBodySchema = z.object({ data: z.unknown() });

const pageMetaSchema = z.object({
  page: z.number(),
  limit: z.number(),
  totalItems: z.number(),
  totalPages: z.number(),
});

export type PageMeta = z.infer<typeof pageMetaSchema>;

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

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  /** Such as the key that makes a repeated order request safe. */
  headers?: Record<string, string>;
}

/** Files travel as a form, for which the browser sets the header itself. Everything else is JSON. */
function encodeBody(body: unknown): Pick<RequestInit, 'headers' | 'body'> {
  if (body === undefined) return {};
  if (body instanceof FormData) return { body };
  return { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

/** Sends a request and turns every failure into an `ApiError`. */
async function request(
  path: `/${string}`,
  { method = 'GET', body, signal, headers }: RequestOptions,
): Promise<Response> {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    const encoded = encodeBody(body);
    response = await fetch(`${API_BASE}${path}`, {
      method,
      ...encoded,
      headers: { ...encoded.headers, ...headers },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    // The caller cancelled on purpose, so this is not a failure to report.
    if (signal?.aborted) throw error;
    throw new ApiError(0, 'NETWORK_ERROR', 'We could not reach the store. Please try again.');
  }

  if (!response.ok) {
    const parsed = errorBodySchema.safeParse(await readJson(response));
    if (parsed.success) {
      const { code, message, details } = parsed.data.error;
      throw new ApiError(response.status, code, message, details);
    }
    throw new ApiError(response.status, 'UNKNOWN_ERROR', 'Something went wrong. Please try again.');
  }

  return response;
}

async function send(
  path: `/${string}`,
  options: RequestOptions,
): Promise<{ status: number; body: unknown }> {
  const response = await request(path, options);
  return { status: response.status, body: await readJson(response) };
}

/** Lets the browser save the answer as a file. Uses the name that the server chose. */
export async function apiDownload(path: `/${string}`, fallbackName: string): Promise<void> {
  const response = await request(path, {});
  const header = response.headers.get('Content-Disposition') ?? '';
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = /filename="?([^";]+)/.exec(header)?.[1] ?? fallbackName;
  link.click();
  URL.revokeObjectURL(url);
}

function parse<Data>(schema: z.ZodType<Data>, value: unknown, status: number): Data {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new ApiError(status, 'INVALID_RESPONSE', 'The store sent an unexpected response.');
  }
  return parsed.data;
}

/** Requests one value. The schema describes the `data` part of the response. */
export async function apiRequest<Data>(
  path: `/${string}`,
  { schema, ...options }: RequestOptions & { schema: z.ZodType<Data> },
): Promise<Data> {
  const { status, body } = await send(path, options);
  return parse(schema, successBodySchema.safeParse(body).data?.data, status);
}

/** For answers without the `data` part, such as those of Better Auth. */
export async function apiRawRequest<Data>(
  path: `/${string}`,
  { schema, ...options }: RequestOptions & { schema: z.ZodType<Data> },
): Promise<Data> {
  const { status, body } = await send(path, options);
  return parse(schema, body, status);
}

/** For requests that are answered without content. */
export async function apiCommand(path: `/${string}`, options: RequestOptions): Promise<void> {
  await send(path, options);
}

export interface Page<Item> {
  items: Item[];
  meta: PageMeta;
}

/** Requests one page of a list. The schema describes one item. */
export async function apiPageRequest<Item>(
  path: `/${string}`,
  { schema, ...options }: RequestOptions & { schema: z.ZodType<Item> },
): Promise<Page<Item>> {
  const { status, body } = await send(path, options);
  const page = parse(z.object({ data: z.array(schema), meta: pageMetaSchema }), body, status);
  return { items: page.data, meta: page.meta };
}

/** Builds a query string and leaves out empty values. */
export function toQueryString(params: Record<string, string | number | undefined>): string {
  const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== '');
  if (entries.length === 0) return '';
  return `?${new URLSearchParams(entries.map(([key, value]) => [key, String(value)])).toString()}`;
}
