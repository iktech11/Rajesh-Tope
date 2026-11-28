import bcrypt from 'npm:bcryptjs@3.0.3';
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

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return jsonResponse({ error: 'Both current password and new password are required.' }, 400, req);
  }

  const { currentPassword, newPassword } = body as Record<string, unknown>;

  if (typeof currentPassword !== 'string' || !currentPassword || typeof newPassword !== 'string' || !newPassword) {
    return jsonResponse({ error: 'Both current password and new password are required.' }, 400, req);
  }

  if (newPassword.length < 4 || newPassword.length > 12) {
    return jsonResponse({ error: 'New password must be between 4 and 12 characters long.' }, 400, req);
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: adminRow, error: fetchErr } = await supabase
      .from('admin_auth')
      .select('password_hash, token_version')
      .eq('key', 'primary_admin')
      .maybeSingle();

    if (fetchErr || !adminRow?.password_hash) {
      return jsonResponse({ error: 'Failed to update password in database' }, 500, req);
    }

    const match = await bcrypt.compare(currentPassword, adminRow.password_hash);
    if (!match) {
      return jsonResponse({ error: 'Current password verification failed.' }, 401, req);
    }

    const salt = await bcrypt.genSalt(12);
    const newHash = await bcrypt.hash(newPassword, salt);
    const nextTokenVersion = Number(adminRow.token_version || 1) + 1;

    const { error: updateErr } = await supabase
      .from('admin_auth')
      .update({
        password_hash: newHash,
        token_version: nextTokenVersion,
        updated_at: new Date().toISOString(),
      })
      .eq('key', 'primary_admin');

    if (updateErr) {
      return jsonResponse({ error: 'Failed to update password in database' }, 500, req);
    }

    return jsonResponse(
      {
        success: true,
        message: 'Password changed successfully. Please log in again with your new password.',
      },
      200,
      req,
    );
  } catch {
    return jsonResponse({ error: 'Failed to update password in database' }, 500, req);
  }
});
