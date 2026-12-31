import { NextResponse } from 'next/server';

const WEB_APP_URL = process.env.GOOGLE_SHEETS_WEB_APP_URL;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 4;

const ipRequestStore = new Map<string, number[]>();

type RegistrationPayload = {
  fullName?: string;
  email?: string;
  phone?: string;
  department?: string;
  level?: string;
  track?: string;
  experience?: string;
  expectations?: string;
  website?: string;
  consent?: boolean;
};

function normalizeText(value: unknown, maxLength: number) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

/** Google Sheets runs a value starting with one of these as a formula; a leading apostrophe makes it plain text. */
function asSheetText(value: string) {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string) {
  return /^\+?[0-9\s()-]{7,20}$/.test(phone);
}

function getIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown';
}

function isRateLimited(ip: string) {
  const now = Date.now();
  const bucket = ipRequestStore.get(ip) ?? [];
  const validRequests = bucket.filter((timestamp) => now - timestamp <= RATE_LIMIT_WINDOW_MS);

  if (validRequests.length >= RATE_LIMIT_MAX) {
    ipRequestStore.set(ip, validRequests);
    return true;
  }

  validRequests.push(now);
  ipRequestStore.set(ip, validRequests);
  return false;
}

function buildValidationError(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function POST(request: Request) {
  if (!WEB_APP_URL) {
    return buildValidationError('Registration is currently unavailable. Please try again later.', 503);
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return buildValidationError('Unsupported request format.', 415);
  }

  const requestUrl = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== requestUrl.host) {
        return buildValidationError('Invalid request origin.', 403);
      }
    } catch {
      return buildValidationError('Invalid request origin.', 403);
    }
  }

  const ip = getIp(request);
  if (isRateLimited(ip)) {
    return buildValidationError('Too many attempts. Please wait a minute and try again.', 429);
  }

  let payload: RegistrationPayload;

  try {
    payload = (await request.json()) as RegistrationPayload;
  } catch {
    return buildValidationError('Invalid request payload.');
  }

  if (payload.website) {
    return NextResponse.json({ message: 'Registration received successfully.' }, { status: 200 });
  }

  const fullName = normalizeText(payload.fullName, 80);
  const email = normalizeText(payload.email, 120).toLowerCase();
  const phone = normalizeText(payload.phone, 20);
  const department = normalizeText(payload.department, 80);
  const level = normalizeText(payload.level, 30);
  const track = normalizeText(payload.track, 80);
  const experience = normalizeText(payload.experience, 20);
  const expectations = normalizeText(payload.expectations, 500);

  if (!fullName || fullName.length < 2) return buildValidationError('Enter a valid full name.');
  if (!isValidEmail(email)) return buildValidationError('Enter a valid email address.');
  if (!isValidPhone(phone)) return buildValidationError('Enter a valid phone number.');
  if (!department || department.length < 2) return buildValidationError('Enter your department.');
  if (!level) return buildValidationError('Select your level.');
  if (!track) return buildValidationError('Select your preferred track.');
  if (!experience) return buildValidationError('Select your experience level.');
  if (!expectations || expectations.length < 10) {
    return buildValidationError('Tell us what you want to gain from the bootcamp.');
  }
  if (payload.consent !== true) {
    return buildValidationError('You must agree to the communication consent checkbox.');
  }

  const outboundData = {
    submittedAt: new Date().toISOString(),
    fullName: asSheetText(fullName),
    email: asSheetText(email),
    phone,
    department: asSheetText(department),
    level: asSheetText(level),
    track: asSheetText(track),
    experience: asSheetText(experience),
    expectations: asSheetText(expectations),
    source: 'GDGOC LASU website',
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);

    const response = await fetch(WEB_APP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(outboundData),
      signal: controller.signal,
      cache: 'no-store',
    }).finally(() => clearTimeout(timeout));

    // Apps Script reports its own errors as an HTML page with status 200.
    const isErrorPage = response.headers.get('content-type')?.includes('text/html');
    if (!response.ok || isErrorPage) {
      return buildValidationError('Submission failed. Please try again shortly.', 502);
    }

    return NextResponse.json({ message: 'Registration received successfully. We will contact you soon.' }, { status: 200 });
  } catch {
    return buildValidationError('Submission failed. Please try again shortly.', 502);
  }
}
