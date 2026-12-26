import { timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const MAX_PATHS = 20;
const ALLOWED_PATH = /^\/(?:(?:blog|team|events|about)(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?)?$/;

function hasValidSecret(request: Request): boolean {
  const secret = process.env.SITE_REVALIDATE_SECRET;
  if (!secret) return false;

  const header = request.headers.get('authorization') ?? '';
  const supplied = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : '';

  const expected = Buffer.from(secret);
  const actual = Buffer.from(supplied);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function readPaths(body: unknown): string[] | null {
  if (typeof body !== 'object' || body === null || !('paths' in body)) return null;
  const { paths } = body as { paths: unknown };
  if (!Array.isArray(paths) || paths.length === 0 || paths.length > MAX_PATHS) return null;
  if (!paths.every((path) => typeof path === 'string' && ALLOWED_PATH.test(path))) return null;
  return paths as string[];
}

export async function POST(request: Request) {
  if (!hasValidSecret(request)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const paths = readPaths(await request.json().catch(() => null));
  if (!paths) {
    return NextResponse.json({ error: 'Send { "paths": ["/blog"] }.' }, { status: 400 });
  }

  for (const path of paths) revalidatePath(path);

  return NextResponse.json({ revalidated: paths });
}
