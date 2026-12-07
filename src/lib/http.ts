import { NextResponse } from 'next/server';
import { z, ZodError } from 'zod';
import { getAdmin } from './auth';
import { ConflictError, rateLimit } from './store';
import { isShowcase } from './runtime';

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export const failure = (
  status: number,
  code: string,
  message: string,
  fields?: unknown,
) =>
  NextResponse.json(
    { error: { code, message, ...(fields ? { fields } : {}) } },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
export function api(handler: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      const publicRead =
        req.method === 'GET' &&
        ['/api/v1/content', '/api/v1/auth/session'].includes(
          new URL(req.url).pathname,
        );
      if (isShowcase() && !publicRead)
        throw new HttpError(
          503,
          'SHOWCASE_MODE',
          'This is a design preview. Submissions and administrator access are not enabled.',
        );
      return await handler(req);
    } catch (error) {
      if (error instanceof HttpError)
        return failure(error.status, error.code, error.message);
      if (error instanceof ConflictError)
        return failure(409, 'CONFLICT', error.message);
      if (error instanceof ZodError)
        return failure(
          422,
          'VALIDATION_ERROR',
          'Please check the highlighted fields.',
          error.flatten(),
        );
      console.error(
        'API request failed:',
        error instanceof Error ? error.message : 'Unknown error',
      );
      return failure(
        500,
        'INTERNAL_ERROR',
        'Something went wrong. Please try again.',
      );
    }
  };
}
export function checkOrigin(req: Request) {
  const origin = req.headers.get('origin');
  const expected = process.env.SITE_URL
    ? new URL(process.env.SITE_URL).origin
    : new URL(req.url).origin;
  // In local development allow localhost and 127.0.0.1 at the same port.
  const actualUrl = new URL(req.url);
  const local =
    process.env.NODE_ENV === 'development' &&
    ['localhost', '127.0.0.1'].includes(actualUrl.hostname);
  const localOrigins = [
    `http://localhost:${actualUrl.port || '3000'}`,
    `http://127.0.0.1:${actualUrl.port || '3000'}`,
  ];
  if (
    !origin ||
    (origin !== expected && !(local && localOrigins.includes(origin)))
  )
    throw new HttpError(403, 'INVALID_ORIGIN', 'This request is not allowed.');
}
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin)
    throw new HttpError(401, 'UNAUTHENTICATED', 'Please sign in to continue.');
  return admin;
}
export async function jsonBody<T>(
  req: Request,
  schema: z.ZodType<T>,
  maxBytes = 250000,
): Promise<T> {
  if (!req.headers.get('content-type')?.includes('application/json'))
    throw new HttpError(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      'Send JSON with Content-Type: application/json.',
    );
  if (Number(req.headers.get('content-length')) > maxBytes)
    throw new HttpError(413, 'BODY_TOO_LARGE', 'The request is too large.');
  const reader = req.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBytes) {
        await reader.cancel();
        throw new HttpError(413, 'BODY_TOO_LARGE', 'The request is too large.');
      }
      chunks.push(value);
    }
  }
  let value;
  try {
    value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(
      400,
      'INVALID_JSON',
      'The request contains invalid JSON.',
    );
  }
  return schema.parse(value);
}
export function throttle(
  req: Request,
  scope: string,
  limit: number,
  seconds: number,
) {
  // Set TRUST_PROXY=1 only behind a proxy which overwrites X-Forwarded-For.
  const ip =
    process.env.TRUST_PROXY === '1'
      ? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
      : 'local';
  if (!rateLimit(`${scope}:${ip}`, limit, seconds))
    throw new HttpError(
      429,
      'RATE_LIMITED',
      'Too many attempts. Please try again later.',
    );
}
export function data(value: unknown, status = 200) {
  return NextResponse.json(value, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}
