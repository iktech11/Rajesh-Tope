import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.ADMIN_INITIAL_PASSWORD;

if (!url || !serviceKey || !password) {
  throw new Error('Required environment variables are missing.');
}

if (password.length < 4 || password.length > 12) {
  throw new Error('Admin password must be between 4 and 12 characters.');
}

const headers = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
  'Content-Type': 'application/json'
};

const endpoint = `${url}/rest/v1/admin_auth`;

const check = await fetch(
  `${endpoint}?key=eq.primary_admin&select=key`,
  { headers }
);

if (!check.ok) throw new Error('Could not check admin account.');

const existing = await check.json();

if (existing.length > 0) {
  throw new Error('Admin already exists. No changes made.');
}

const hash = await bcrypt.hash(password, 12);

const insert = await fetch(`${endpoint}?on_conflict=key`, {
  method: 'POST',
  headers: {
    ...headers,
    Prefer: 'return=representation,resolution=ignore-duplicates'
  },
  body: JSON.stringify({
    key: 'primary_admin',
    password_hash: hash,
    token_version: 1,
    updated_at: new Date().toISOString()
  })
});

if (!insert.ok) {
  throw new Error(`Admin creation failed: HTTP ${insert.status}`);
}

const result = await insert.json();

if (!result.length) {
  throw new Error('Admin was not created. Please verify database state.');
}

console.log('SUCCESS: Initial Supabase admin account created.');
console.log('Admin key: primary_admin');