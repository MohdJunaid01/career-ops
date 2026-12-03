import { NextResponse } from "next/server";
import type { z, ZodTypeAny } from "zod";
import { getAllowedOrigins } from "./env";

const MAX_BODY_BYTES = 32 * 1024;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_IP = 20;
const MAX_GLOBAL_REQUESTS = 100;
const MAX_TRACKED_IPS = 500;

interface RateBucket {
  timestamps: number[];
}

const ipBuckets = new Map<string, RateBucket>();
const globalTimestamps: number[] = [];

function pruneOld(timestamps: number[], cutoff: number): number[] {
  let idx = 0;
  while (idx < timestamps.length && timestamps[idx] < cutoff) {
    idx++;
  }
  return idx === 0 ? timestamps : timestamps.slice(idx);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

export function checkOriginAllowed(request: Request): boolean {
  const origin = request.headers.get("origin")?.trim().replace(/\/$/, "");
  const host = request.headers.get("host")?.trim();

  // Non-browser curl/server calls without an Origin header are allowed when same-host or local testing,
  // unless an explicit cross-site Origin header is present and mismatched.
  if (!origin) return true;

  if (host) {
    const expectedHttp = `http://${host}`;
    const expectedHttps = `https://${host}`;
    if (origin === expectedHttp || origin === expectedHttps) {
      return true;
    }
  }

  const allowed = getAllowedOrigins();
  if (allowed.includes(origin)) {
    return true;
  }

  return false;
}

export function checkRateLimit(clientIp: string): {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
} {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  // Global circuit breaker
  const recentGlobal = pruneOld(globalTimestamps, cutoff);
  globalTimestamps.length = 0;
  globalTimestamps.push(...recentGlobal);

  if (globalTimestamps.length >= MAX_GLOBAL_REQUESTS) {
    const oldest = globalTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSeconds, remaining: 0 };
  }

  // Per-IP window (prune stale buckets if tracked IPs grow large)
  if (ipBuckets.size >= MAX_TRACKED_IPS) {
    for (const [key, bucket] of ipBuckets) {
      const latest = bucket.timestamps[bucket.timestamps.length - 1] ?? 0;
      if (latest < cutoff) {
        ipBuckets.delete(key);
      }
    }
    while (ipBuckets.size >= MAX_TRACKED_IPS) {
      const oldestKey = ipBuckets.keys().next().value;
      if (!oldestKey) break;
      ipBuckets.delete(oldestKey);
    }
  }

  const existing = ipBuckets.get(clientIp);
  const recentIp = existing ? pruneOld(existing.timestamps, cutoff) : [];

  if (recentIp.length >= MAX_REQUESTS_PER_IP) {
    ipBuckets.set(clientIp, { timestamps: recentIp });
    const oldest = recentIp[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSeconds, remaining: 0 };
  }

  recentIp.push(now);
  ipBuckets.set(clientIp, { timestamps: recentIp });
  globalTimestamps.push(now);

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, MAX_REQUESTS_PER_IP - recentIp.length),
  };
}

export function resetRateLimitsForTests(): void {
  ipBuckets.clear();
  globalTimestamps.length = 0;
}

export async function parseAndGuardAiRequest<TSchema extends ZodTypeAny>(
  request: Request,
  schema: TSchema
): Promise<
  | { ok: true; data: z.infer<TSchema>; remaining: number }
  | { ok: false; response: NextResponse }
> {
  if (!checkOriginAllowed(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Cross-origin requests to this AI endpoint are not permitted.",
          code: "FORBIDDEN_ORIGIN",
          retryable: false,
        },
        { status: 403 }
      ),
    };
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Request payload exceeds maximum allowed size.",
          code: "PAYLOAD_TOO_LARGE",
          retryable: false,
        },
        { status: 413 }
      ),
    };
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: `Rate limit reached. Please wait ${rate.retryAfterSeconds}s before trying again.`,
          code: "RATE_LIMITED",
          retryable: true,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
          },
        }
      ),
    };
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unable to read request body.", code: "BAD_REQUEST", retryable: false },
        { status: 400 }
      ),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Request payload exceeds 32 KB limit.",
          code: "PAYLOAD_TOO_LARGE",
          retryable: false,
        },
        { status: 413 }
      ),
    };
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid JSON body.", code: "INVALID_JSON", retryable: false },
        { status: 400 }
      ),
    };
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Input validation failed.",
          code: "VALIDATION_ERROR",
          details: parsed.error.issues.map((i) => `${i.path.join(".") || "root"}: ${i.message}`),
          retryable: false,
        },
        { status: 400 }
      ),
    };
  }

  return { ok: true, data: parsed.data, remaining: rate.remaining };
}
