type Bucket = {
  timestamps: number[]
}

export type RateLimitConfig = {
  /** Max requests allowed in the sliding window. */
  limit: number
  /** Sliding window length in milliseconds. */
  windowMs: number
  /** Optional short burst cap (requests per 60s). */
  burstLimit?: number
}

export type RateLimitResult =
  | { ok: true; remaining: number; limit: number }
  | { ok: false; retryAfterSec: number; limit: number }

const MAX_KEYS = 2000
const buckets = new Map<string, Bucket>()

/** Shared server-key limits vs BYOK (user's own key) limits. */
export const SHARED_AI_LIMIT: RateLimitConfig = {
  limit: 15,
  windowMs: 10 * 60_000,
  burstLimit: 5,
}

export const BYOK_AI_LIMIT: RateLimitConfig = {
  limit: 45,
  windowMs: 10 * 60_000,
  burstLimit: 12,
}

export const TTS_LIMIT: RateLimitConfig = {
  limit: 180,
  windowMs: 10 * 60_000,
  burstLimit: 60,
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first.slice(0, 64)
  }
  const realIp = request.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp.slice(0, 64)
  return 'local'
}

/**
 * Reject cross-origin browser calls attempting to piggyback on the server's AI key.
 * Requests without an Origin header (same-origin curl/SSR/tests) are allowed.
 */
export function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    const originUrl = new URL(origin)
    const host = request.headers.get('host')?.toLowerCase()
    if (host && originUrl.host.toLowerCase() === host) return true
    if (originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1') return true
    return false
  } catch {
    return false
  }
}

function pruneBuckets(now: number, maxWindowMs: number) {
  if (buckets.size <= MAX_KEYS) return
  for (const [key, bucket] of buckets) {
    if (!bucket.timestamps.length || now - bucket.timestamps[bucket.timestamps.length - 1] > maxWindowMs) {
      buckets.delete(key)
    }
    if (buckets.size <= MAX_KEYS * 0.75) break
  }
}

export function checkRateLimit(key: string, config: RateLimitConfig, now = Date.now()): RateLimitResult {
  pruneBuckets(now, config.windowMs)
  const bucket = buckets.get(key) ?? { timestamps: [] }
  const cutoff = now - config.windowMs
  bucket.timestamps = bucket.timestamps.filter(ts => ts > cutoff)

  if (config.burstLimit) {
    const burstCutoff = now - 60_000
    const recent = bucket.timestamps.filter(ts => ts > burstCutoff)
    if (recent.length >= config.burstLimit) {
      const retryAfterSec = Math.max(1, Math.ceil((recent[0] + 60_000 - now) / 1000))
      buckets.set(key, bucket)
      return { ok: false, retryAfterSec, limit: config.burstLimit }
    }
  }

  if (bucket.timestamps.length >= config.limit) {
    const retryAfterSec = Math.max(1, Math.ceil((bucket.timestamps[0] + config.windowMs - now) / 1000))
    buckets.set(key, bucket)
    return { ok: false, retryAfterSec, limit: config.limit }
  }

  bucket.timestamps.push(now)
  buckets.set(key, bucket)
  return { ok: true, remaining: config.limit - bucket.timestamps.length, limit: config.limit }
}

/** Reset in-memory buckets (for unit tests). */
export function resetRateLimits() {
  buckets.clear()
}
