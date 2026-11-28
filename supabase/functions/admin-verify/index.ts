import { handlePreflight, jsonResponse } from '../_shared/cors.ts';
import { verifyAdminRequest } from '../_shared/auth.ts';

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405, req);
  }

  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return jsonResponse({ error: 'Unauthorized: Session expired or invalid' }, 401, req);
  }

  return jsonResponse({ valid: true, admin: { role: 'admin', tv: admin.tv } }, 200, req);
});
