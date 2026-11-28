import bcrypt from 'npm:bcryptjs@3.0.3';
import { handlePreflight, jsonResponse } from '../_shared/cors.ts';
import { getSupabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { signAdminJwt } from '../_shared/auth.ts';
import { checkRateLimit, resetRateLimitBucket } from '../_shared/rateLimit.ts';

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, req);
  }

  const maxAttempts = parseInt(Deno.env.get('LOGIN_MAX_ATTEMPTS') || '5', 10);
  const windowMinutes = parseInt(Deno.env.get('LOGIN_WINDOW_MINUTES') || '15', 10);

  let bucketKey: string | null = null;
  try {
    const rateCheck = await checkRateLimit(req, 'login', maxAttempts, windowMinutes * 60);
    bucketKey = rateCheck.bucketKey;

    if (rateCheck.result.missingIpRejected) {
      return jsonResponse({ error: 'Unable to verify client request origin.' }, 400, req);
    }

    if (!rateCheck.result.allowed) {
      const waitMinutes = Math.max(1, Math.ceil(rateCheck.result.retryAfterSeconds / 60));
      return jsonResponse(
        { error: `Too many login attempts. Please try again after ${waitMinutes} minute(s).` },
        429,
        req,
      );
    }
  } catch {
    return jsonResponse({ error: 'Authentication service error' }, 500, req);
  }

  const body = await req.json().catch(() => null);
  const password = body && typeof body === 'object' ? (body as Record<string, unknown>).password : null;

  if (typeof password !== 'string' || !password) {
    return jsonResponse({ error: 'Invalid credentials' }, 401, req);
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: adminRow, error } = await supabase
      .from('admin_auth')
      .select('password_hash, token_version')
      .eq('key', 'primary_admin')
      .maybeSingle();

    // Fail closed if admin_auth has not been initialized via offline migration/setup
    if (error || !adminRow?.password_hash) {
      return jsonResponse({ error: 'Authentication service not initialized' }, 500, req);
    }

    const isMatch = await bcrypt.compare(password, adminRow.password_hash);
    if (!isMatch) {
      return jsonResponse({ error: 'Invalid credentials' }, 401, req);
    }

    await resetRateLimitBucket(bucketKey).catch(() => {});

    const token = await signAdminJwt(Number(adminRow.token_version || 1));

    return jsonResponse(
      {
        success: true,
        token,
        expiresIn: '8h',
        message: 'Authentication successful',
      },
      200,
      req,
    );
  } catch {
    return jsonResponse({ error: 'Authentication service error' }, 500, req);
  }
});
