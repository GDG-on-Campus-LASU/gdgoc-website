/**
 * The single axios instance every API call goes through.
 *
 * One instance, not a bare `axios.get` per call site, so the base URL,
 * timeout and error handling are decided once. If the API ever needs a header
 * on every request, this is the only file that changes.
 *
 * Works on both sides of the render: the server components prefetch through
 * the same client the browser uses, so there is one definition of what a
 * request to this API looks like.
 */
import axios, { AxiosError, type AxiosInstance } from 'axios';
import type { ApiErrorBody } from './types';

/**
 * NEXT_PUBLIC_ because the browser calls the API directly (the submit form,
 * and any client-side refetch). It holds no secret — the API decides who may
 * call it with CORS_ORIGINS, and every write needs a token the browser never
 * sees.
 */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/+$/, '');

export function isApiConfigured(): boolean {
  return API_BASE_URL.length > 0;
}

/**
 * A request that failed, with the API's own message already extracted.
 *
 * The point is that call sites never dig through `error.response.data`. They
 * get `error.message` worth showing a person, plus `status` and `details` when
 * they want to be cleverer about it.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly details?: { path: string; message: string }[];
  /** True when the request never got an answer: offline, DNS, CORS, timeout. */
  readonly isNetworkError: boolean;

  constructor(
    message: string,
    options: {
      status?: number;
      details?: { path: string; message: string }[];
      isNetworkError?: boolean;
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status ?? 0;
    if (options.details) this.details = options.details;
    this.isNetworkError = options.isNetworkError ?? false;
  }

  /** Field-level messages flattened for display, e.g. in a form. */
  get fieldSummary(): string {
    if (!this.details?.length) return this.message;
    return this.details.map((detail) => `${detail.path}: ${detail.message}`).join('; ');
  }
}

// Long enough for a photo on mobile data after the API has been idle.
const TIMEOUT_MS = 60_000;

function createClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    timeout: TIMEOUT_MS,
    headers: { Accept: 'application/json' },
    /**
     * No cookies. Auth is a bearer token held only by server-side callers, so
     * sending credentials would gain nothing and would force the API into the
     * stricter CORS rules that come with them.
     */
    withCredentials: false,
  });

  instance.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      // Rejecting with ApiError means React Query's `error` is always this
      // type, so no component has to narrow an AxiosError.
      return Promise.reject(toApiError(error));
    },
  );

  return instance;
}

function toApiError(error: unknown): ApiError {
  if (!axios.isAxiosError(error)) {
    return error instanceof ApiError
      ? error
      : new ApiError(error instanceof Error ? error.message : 'Unexpected error.');
  }

  const axiosError = error as AxiosError<ApiErrorBody>;

  if (axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT') {
    return new ApiError('The API took too long to respond.', { isNetworkError: true });
  }

  if (!axiosError.response) {
    /**
     * No response at all. In a browser this is also what a CORS rejection
     * looks like — the request was made but the answer was withheld — so the
     * message names that possibility rather than insisting the API is down.
     */
    return new ApiError(
      'Could not reach the API. It may be offline, or this origin may not be allowed to call it.',
      { isNetworkError: true },
    );
  }

  const { status, data } = axiosError.response;
  const message =
    typeof data?.error === 'string' && data.error.length > 0
      ? data.error
      : `Request failed (${status}).`;

  return new ApiError(message, {
    status,
    ...(data?.details ? { details: data.details } : {}),
  });
}

export const api = createClient();
