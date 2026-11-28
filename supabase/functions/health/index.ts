import { handlePreflight, jsonResponse } from '../_shared/cors.ts';
import { getSupabaseAdmin } from '../_shared/supabaseAdmin.ts';

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405, req);
  }

  let dbConnected = false;
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('submissions')
      .select('id', { count: 'exact', head: true });
    dbConnected = !error;
  } catch {
    dbConnected = false;
  }

  return jsonResponse(
    {
      status: dbConnected ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      database: {
        connected: dbConnected,
        engine: 'Supabase PostgreSQL',
      },
      environment: Deno.env.get('DENO_DEPLOYMENT_ID') ? 'production' : 'staging-local',
    },
    dbConnected ? 200 : 503,
    req,
  );
});
