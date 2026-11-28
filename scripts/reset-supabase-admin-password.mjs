
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.ADMIN_INITIAL_PASSWORD;

if (!url || !serviceKey || !password) {
  throw new Error('Required environment variables are missing.');
}

if (password.length < 12) {
  throw new Error('Password must be at least 12 characters.');
}

const headers = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  'Content-Type': 'application/json',
};

const endpoint = `${url}/rest/v1/admin_auth`;

const check = await fetch(
  `${endpoint}?key=eq.primary_admin&select=key,token_version`,
  { headers }
);

if (!check.ok) throw new Error('Could not verify admin record.');

const rows = await check.json();

if (rows.length !== 1) {
  throw new Error('Expected exactly one primary admin record. No changes made.');
}

const hash = await bcrypt.hash(password, 12);
const nextVersion = Number(rows[0].token_version || 1) + 1;

const update = await fetch(
  `${endpoint}?key=eq.primary_admin`,
  {
    method: 'PATCH',
    headers: {
      ...headers,
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      password_hash: hash,
      token_version: nextVersion,
      updated_at: new Date().toISOString(),
    }),
  }
);

if (!update.ok) {
  throw new Error(`Admin password update failed: HTTP ${update.status}`);
}

const result = await update.json();

if (result.length !== 1) {
  throw new Error('Password update could not be confirmed.');
}

console.log('SUCCESS: Admin password updated.');
console.log('Token version:', nextVersion);
console.log('All previous admin sessions have been invalidated.');
