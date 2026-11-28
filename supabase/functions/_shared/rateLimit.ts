import { getSupabaseAdmin } from './supabaseAdmin.ts';

const IPV4_REGEX =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;
const IPV6_REGEX = /^[0-9a-fA-F:]{2,45}$/;

function isValidIp(value: string | null): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 45) return false;
  return IPV4_REGEX.test(trimmed) || (trimmed.includes(':') && IPV6_REGEX.test(trimmed));
}

export interface ClientIpResult {
  ip: string | null;
  sourceHeader: string | null;
}

/**
 * Extracts client IP from platform-supplied headers.
 * Strict rejection for missing IP is gated behind STRICT_IP_HEADER=true
 * until live Supabase Edge Runtime headers are verified in staging.
 */
export function extractClientIp(req: Request): ClientIpResult {
  const cfIp = req.headers.get('cf-connecting-ip');
  if (isValidIp(cfIp)) {
    return { ip: cfIp.trim(), sourceHeader: 'cf-connecting-ip' };
  }

  const realIp = req.headers.get('x-real-ip');
  if (isValidIp(realIp)) {
    return { ip: realIp.trim(), sourceHeader: 'x-real-ip' };
  }

  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',').map((p) => p.trim()).filter(Boolean);
    // Prefer the rightmost proxy-appended IP if platform headers are absent
    const candidate = parts.length > 0 ? parts[parts.length - 1] : null;
    if (isValidIp(candidate)) {
      return { ip: candidate, sourceHeader: 'x-forwarded-for' };
    }
  }

  return { ip: null, sourceHeader: null };
}

export interface RateLimitCheck {
  allowed: boolean;
  retryAfterSeconds: number;
  missingIpRejected?: boolean;
}

export async function checkRateLimit(
  req: Request,
  prefix: 'login' | 'submit',
  maxAttempts: number,
  windowSeconds: number,
): Promise<{ result: RateLimitCheck; bucketKey: string | null }> {
  const { ip } = extractClientIp(req);
  const strictIp = Deno.env.get('STRICT_IP_HEADER') === 'true';

  if (!ip) {
    if (strictIp) {
      return {
        result: { allowed: false, retryAfterSeconds: 0, missingIpRejected: true },
        bucketKey: null,
      };
    }
    // Staging mode before platform IP header verification: do not collapse all users into one shared 'unknown' bucket.
    return {
      result: { allowed: true, retryAfterSeconds: 0 },
      bucketKey: null,
    };
  }

  const bucketKey = `${prefix}:${ip}`;
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase.rpc('check_and_increment_rate_limit', {
    p_bucket_key: bucketKey,
    p_max_attempts: maxAttempts,
    p_window_seconds: windowSeconds,
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    throw new Error('Rate-limit RPC failed.');
  }

  // Probabilistic bounded cleanup (~5% of requests)
  if (Math.random() < 0.05) {
    supabase.rpc('cleanup_expired_security_records', { p_batch_size: 100 }).then(() => {}, () => {});
  }

  const row = data[0];
  return {
    result: {
      allowed: Boolean(row.allowed),
      retryAfterSeconds: Number(row.retry_after_seconds || 0),
    },
    bucketKey,
  };
}

export async function resetRateLimitBucket(bucketKey: string | null): Promise<void> {
  if (!bucketKey) return;
  const supabase = getSupabaseAdmin();
  await supabase.rpc('reset_rate_limit', { p_bucket_key: bucketKey });
}
