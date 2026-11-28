import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const EXPECTED_SUPABASE_HOST = 'tuniddabnuqrqcsucbyl.supabase.co';

function assertValidSupabaseUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('SUPABASE_URL is not a valid URL.');
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== EXPECTED_SUPABASE_HOST) {
    throw new Error(`SUPABASE_URL hostname must be ${EXPECTED_SUPABASE_HOST}.`);
  }
  return `${parsed.origin}`;
}

function validateNewPassword(password) {
  if (typeof password !== 'string' || password.length < 4 || password.length > 12) {
    throw new Error('Password must be between 4 and 12 characters.');
  }
}

function promptHidden(label) {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
      reject(new Error('An interactive TTY terminal is required for hidden password input.'));
      return;
    }

    process.stdout.write(label);

    const stdin = process.stdin;
    const wasRaw = Boolean(stdin.isRaw);
    let value = '';
    let settled = false;

    const cleanup = () => {
      stdin.removeListener('data', onData);
      try {
        stdin.setRawMode(wasRaw);
      } catch {
        // Ignore raw mode restore errors on closed streams
      }
      stdin.pause();
    };

    const onData = (chunk) => {
      const str = typeof chunk === 'string' ? chunk : chunk.toString('utf8');
      for (const ch of str) {
        if (ch === '\u0003') {
          if (!settled) {
            settled = true;
            cleanup();
            process.stdout.write('\n');
            process.exit(130);
          }
          return;
        }
        if (ch === '\r' || ch === '\n') {
          if (!settled) {
            settled = true;
            cleanup();
            process.stdout.write('\n');
            resolve(value);
          }
          return;
        }
        if (ch === '\u0008' || ch === '\u007f') {
          value = value.slice(0, -1);
          continue;
        }
        if (ch < ' ') {
          continue;
        }
        value += ch;
      }
    };

    try {
      stdin.setRawMode(true);
      stdin.resume();
      stdin.setEncoding('utf8');
      stdin.on('data', onData);
    } catch (err) {
      if (!settled) {
        settled = true;
        cleanup();
        reject(err);
      }
    }
  });
}

async function main() {
  const rawUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!rawUrl || !serviceKey) {
    throw new Error('Required Supabase environment variables are missing.');
  }

  const url = assertValidSupabaseUrl(rawUrl);

  const password = await promptHidden('Enter new admin password (hidden): ');
  const confirmPassword = await promptHidden('Confirm new admin password (hidden): ');

  if (password !== confirmPassword) {
    throw new Error('Password confirmation does not match.');
  }

  validateNewPassword(password);

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  const endpoint = `${url}/rest/v1/admin_auth`;

  const check = await fetch(
    `${endpoint}?key=eq.primary_admin&select=key,token_version`,
    { headers },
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
    },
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
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
