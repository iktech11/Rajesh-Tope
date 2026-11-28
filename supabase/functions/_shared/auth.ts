import { SignJWT, jwtVerify, type JWTPayload } from 'npm:jose@5';
import { getSupabaseAdmin } from './supabaseAdmin.ts';

export interface VerifiedAdmin {
  jti: string;
  exp: number;
  tv: number;
  payload: JWTPayload;
}

function getJwtSecretBytes(): Uint8Array {
  const secret = Deno.env.get('ADMIN_JWT_SECRET')?.trim();
  if (!secret || secret.length < 32) {
    throw new Error('ADMIN_JWT_SECRET must be configured with at least 32 characters.');
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminJwt(tokenVersion: number): Promise<string> {
  const secret = getJwtSecretBytes();
  const jti = crypto.randomUUID();

  return await new SignJWT({ role: 'admin', tv: tokenVersion })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secret);
}

export async function verifyAdminRequest(req: Request): Promise<VerifiedAdmin | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return null;
  }

  try {
    const secret = getJwtSecretBytes();
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
    });

    if (
      payload.role !== 'admin' ||
      typeof payload.jti !== 'string' ||
      !payload.jti ||
      typeof payload.tv !== 'number' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }

    const supabase = getSupabaseAdmin();

    // Verify token_version matches active admin_auth record
    const { data: adminRow, error: adminErr } = await supabase
      .from('admin_auth')
      .select('token_version')
      .eq('key', 'primary_admin')
      .maybeSingle();

    if (adminErr || !adminRow || adminRow.token_version !== payload.tv) {
      return null;
    }

    // Verify token has not been explicitly revoked via logout
    const { data: revokedRow, error: revokedErr } = await supabase
      .from('revoked_tokens')
      .select('jti')
      .eq('jti', payload.jti)
      .maybeSingle();

    if (revokedErr || revokedRow) {
      return null;
    }

    return {
      jti: payload.jti,
      exp: payload.exp,
      tv: payload.tv,
      payload,
    };
  } catch {
    return null;
  }
}
