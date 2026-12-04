import { handlePreflight, jsonResponse } from '../_shared/cors.ts';
import { getSupabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { verifyAdminRequest } from '../_shared/auth.ts';
import { checkRateLimit } from '../_shared/rateLimit.ts';

const VALID_STATUSES = ['New', 'Under Review', 'Action Taken', 'Resolved', 'Closed'] as const;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function generateRefNo(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  const sixDigits = 100000 + (arr[0] % 900000);
  return `RT-${new Date().getFullYear()}-${sixDigits}`;
}

function mapSubmissionRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    refNo: String(row.ref_no),
    fullName: String(row.full_name),
    mobile: String(row.mobile),
    email: row.email ? String(row.email) : '',
    village: String(row.village),
    subject: String(row.subject),
    message: String(row.message),
    date: String(row.date),
    status: String(row.status),
    adminNotes: String(row.admin_notes ?? ''),
  };
}

function extractPatchId(req: Request): string | null {
  const url = new URL(req.url);
  const parts = url.pathname.split('/').filter(Boolean);
  const idx = parts.lastIndexOf('submissions');
  if (idx !== -1 && idx + 1 < parts.length) {
    return parts[idx + 1];
  }
  return url.searchParams.get('id');
}

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method === 'POST') {
    try {
      const { result: rate } = await checkRateLimit(req, 'submit', 10, 300);
      if (rate.missingIpRejected) {
        return jsonResponse({ error: 'Unable to verify client request origin.' }, 400, req);
      }
      if (!rate.allowed) {
        return jsonResponse(
          { error: 'Submission limit reached. Please wait a few minutes before submitting again.' },
          429,
          req,
        );
      }

      const body = await req.json().catch(() => null);
      if (!body || typeof body !== 'object') {
        return jsonResponse({ error: 'Invalid JSON payload.' }, 400, req);
      }

      const { fullName, mobile, email, village, subject, message } = body as Record<string, unknown>;

      if (typeof fullName !== 'string' || !fullName.trim()) {
        return jsonResponse({ error: 'Full Name is required.' }, 400, req);
      }

      const cleanMobile = (typeof mobile === 'string' ? mobile : String(mobile ?? '')).replace(/\D/g, '');
      if (cleanMobile.length !== 10) {
        return jsonResponse({ error: 'Valid 10-digit Mobile Number is required.' }, 400, req);
      }

      const cleanEmail = typeof email === 'string' ? email.trim() : '';
      if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
        return jsonResponse({ error: 'Valid Email Address is required.' }, 400, req);
      }

      if (typeof village !== 'string' || !village.trim()) {
        return jsonResponse({ error: 'Village / City is required.' }, 400, req);
      }

      if (typeof subject !== 'string' || !subject.trim()) {
        return jsonResponse({ error: 'Subject is required.' }, 400, req);
      }

      if (typeof message !== 'string' || message.trim().length < 10) {
        return jsonResponse(
          { error: 'Detailed representation (at least 10 characters) is required.' },
          400,
          req,
        );
      }

      const supabase = getSupabaseAdmin();
      const todayDate = new Date().toISOString().split('T')[0];

      // Retry ref_no generation on unique constraint collision (23505)
      for (let attempt = 0; attempt < 5; attempt++) {
        const refNo = generateRefNo();
        const { error } = await supabase.from('submissions').insert({
          ref_no: refNo,
          full_name: fullName.trim(),
          mobile: cleanMobile,
          email: cleanEmail,
          village: village.trim(),
          subject: subject.trim(),
          message: message.trim(),
          date: todayDate,
          status: 'New',
          admin_notes: '',
        });

        if (!error) {
          return jsonResponse(
            {
              success: true,
              refNo,
              message: 'Representation registered successfully.',
            },
            201,
            req,
          );
        }

        if (error.code !== '23505') {
          return jsonResponse({ error: 'Database service error. Please try again later.' }, 500, req);
        }
      }

      return jsonResponse({ error: 'Database service error. Please try again later.' }, 500, req);
    } catch {
      return jsonResponse({ error: 'Database service error. Please try again later.' }, 500, req);
    }
  }

  if (req.method === 'GET') {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return jsonResponse({ error: 'Unauthorized: Session expired or invalid' }, 401, req);
    }

    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('submissions')
        .select('id, ref_no, full_name, mobile, email, village, subject, message, date, status, admin_notes')
        .order('created_at', { ascending: false });

      if (error) {
        return jsonResponse({ error: 'Failed to retrieve submissions from database' }, 500, req);
      }

      return jsonResponse({ submissions: (data || []).map(mapSubmissionRow) }, 200, req);
    } catch {
      return jsonResponse({ error: 'Failed to retrieve submissions from database' }, 500, req);
    }
  }

  if (req.method === 'PATCH') {
    const admin = await verifyAdminRequest(req);
    if (!admin) {
      return jsonResponse({ error: 'Unauthorized: Session expired or invalid' }, 401, req);
    }

    const id = extractPatchId(req);
    if (!id || !UUID_REGEX.test(id)) {
      return jsonResponse({ error: 'Submission not found' }, 404, req);
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid request body' }, 400, req);
    }

    const { status, adminNotes } = body as Record<string, unknown>;
    const updateFields: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (status !== undefined) {
      if (typeof status !== 'string' || !VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])) {
        return jsonResponse({ error: 'Invalid status value' }, 400, req);
      }
      updateFields.status = status;
    }

    if (adminNotes !== undefined) {
      updateFields.admin_notes = String(adminNotes);
    }

    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from('submissions')
        .update(updateFields)
        .eq('id', id)
        .select('id, ref_no, full_name, mobile, email, village, subject, message, date, status, admin_notes')
        .maybeSingle();

      if (error) {
        return jsonResponse({ error: 'Failed to update submission in database' }, 500, req);
      }

      if (!data) {
        return jsonResponse({ error: 'Submission not found' }, 404, req);
      }

      return jsonResponse({ success: true, submission: mapSubmissionRow(data) }, 200, req);
    } catch {
      return jsonResponse({ error: 'Failed to update submission in database' }, 500, req);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405, req);
});
