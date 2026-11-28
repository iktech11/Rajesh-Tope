import { handlePreflight, jsonResponse } from '../_shared/cors.ts';
import { getSupabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { verifyAdminRequest } from '../_shared/auth.ts';

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, req);
  }

  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return jsonResponse({ error: 'Unauthorized: Session expired or invalid' }, 401, req);
  }

  try {
    const supabase = getSupabaseAdmin();
    const expiresAtIso = new Date(admin.exp * 1000).toISOString();

    const { error } = await supabase
      .from('revoked_tokens')
      .upsert(
        {
          jti: admin.jti,
          expires_at: expiresAtIso,
          revoked_at: new Date().toISOString(),
        },
        { onConflict: 'jti' },
      );

    if (error) {
      return jsonResponse({ error: 'Logout failed.' }, 500, req);
    }

    // Opportunistic bounded cleanup
    if (Math.random() < 0.25) {
      supabase.rpc('cleanup_expired_security_records', { p_batch_size: 100 }).then(() => {}, () => {});
    }

    return jsonResponse({ success: true, message: 'Logged out successfully.' }, 200, req);
  } catch {
    return jsonResponse({ error: 'Logout failed.' }, 500, req);
  }
});
