CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Public Connect Submissions
CREATE TABLE IF NOT EXISTS public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_id TEXT UNIQUE,
  ref_no TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL CHECK (char_length(btrim(full_name)) > 0),
  mobile TEXT NOT NULL CHECK (mobile ~ '^[0-9]{10}$'),
  village TEXT NOT NULL CHECK (char_length(btrim(village)) > 0),
  subject TEXT NOT NULL CHECK (char_length(btrim(subject)) > 0),
  message TEXT NOT NULL CHECK (char_length(btrim(message)) >= 10),
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'Under Review', 'Action Taken', 'Resolved', 'Closed')),
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_submissions_created_at
  ON public.submissions (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_submissions_status
  ON public.submissions (status);

-- 2. Admin Authentication
CREATE TABLE IF NOT EXISTS public.admin_auth (
  key TEXT PRIMARY KEY DEFAULT 'primary_admin',
  password_hash TEXT NOT NULL,
  token_version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Revoked Admin Tokens
CREATE TABLE IF NOT EXISTS public.revoked_tokens (
  jti TEXT PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_revoked_tokens_expires_at
  ON public.revoked_tokens (expires_at);

-- 4. Atomic Rate Limits
CREATE TABLE IF NOT EXISTS public.rate_limits (
  bucket_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  reset_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_at
  ON public.rate_limits (reset_at);

-- 5. Atomic Rate-Limit Check & Increment RPC
CREATE OR REPLACE FUNCTION public.check_and_increment_rate_limit(
  p_bucket_key TEXT,
  p_max_attempts INTEGER,
  p_window_seconds INTEGER
)
RETURNS TABLE (allowed BOOLEAN, current_attempts INTEGER, retry_after_seconds INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_attempts INTEGER;
  v_reset_at TIMESTAMPTZ;
BEGIN
  IF p_bucket_key IS NULL OR char_length(p_bucket_key) = 0 OR char_length(p_bucket_key) > 128
     OR p_bucket_key !~ '^(login|submit):' THEN
    RAISE EXCEPTION 'Invalid rate-limit bucket key';
  END IF;

  IF p_max_attempts IS NULL OR p_max_attempts < 1 OR p_max_attempts > 1000 THEN
    RAISE EXCEPTION 'Invalid max_attempts parameter';
  END IF;

  IF p_window_seconds IS NULL OR p_window_seconds < 1 OR p_window_seconds > 86400 THEN
    RAISE EXCEPTION 'Invalid window_seconds parameter';
  END IF;

  INSERT INTO public.rate_limits (bucket_key, attempts, reset_at)
  VALUES (p_bucket_key, 1, v_now + make_interval(secs => p_window_seconds))
  ON CONFLICT (bucket_key) DO UPDATE
  SET
    attempts = CASE
      WHEN public.rate_limits.reset_at <= v_now THEN 1
      ELSE public.rate_limits.attempts + 1
    END,
    reset_at = CASE
      WHEN public.rate_limits.reset_at <= v_now THEN v_now + make_interval(secs => p_window_seconds)
      ELSE public.rate_limits.reset_at
    END
  RETURNING public.rate_limits.attempts, public.rate_limits.reset_at
  INTO v_attempts, v_reset_at;

  IF v_attempts > p_max_attempts THEN
    RETURN QUERY SELECT
      FALSE,
      v_attempts,
      GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_reset_at - v_now)))::INTEGER);
  ELSE
    RETURN QUERY SELECT TRUE, v_attempts, 0;
  END IF;
END;
$$;

-- 6. Atomic Rate-Limit Reset RPC (used on successful admin login)
CREATE OR REPLACE FUNCTION public.reset_rate_limit(p_bucket_key TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF p_bucket_key IS NULL OR char_length(p_bucket_key) = 0 OR char_length(p_bucket_key) > 128
     OR p_bucket_key !~ '^(login|submit):' THEN
    RAISE EXCEPTION 'Invalid rate-limit bucket key';
  END IF;

  DELETE FROM public.rate_limits WHERE bucket_key = p_bucket_key;
END;
$$;

-- 7. Bounded Batch Cleanup RPC (for pg_cron or probabilistic Edge Function invocation)
CREATE OR REPLACE FUNCTION public.cleanup_expired_security_records(
  p_batch_size INTEGER DEFAULT 100
)
RETURNS TABLE (deleted_rate_limits INTEGER, deleted_revoked_tokens INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now TIMESTAMPTZ := NOW();
  v_deleted_rate_limits INTEGER := 0;
  v_deleted_revoked_tokens INTEGER := 0;
BEGIN
  IF p_batch_size IS NULL OR p_batch_size < 1 OR p_batch_size > 1000 THEN
    RAISE EXCEPTION 'Invalid batch_size parameter';
  END IF;

  DELETE FROM public.rate_limits
  WHERE ctid IN (
    SELECT ctid
    FROM public.rate_limits
    WHERE reset_at < v_now - INTERVAL '1 hour'
    LIMIT p_batch_size
  );
  GET DIAGNOSTICS v_deleted_rate_limits = ROW_COUNT;

  DELETE FROM public.revoked_tokens
  WHERE ctid IN (
    SELECT ctid
    FROM public.revoked_tokens
    WHERE expires_at < v_now
    LIMIT p_batch_size
  );
  GET DIAGNOSTICS v_deleted_revoked_tokens = ROW_COUNT;

  RETURN QUERY SELECT v_deleted_rate_limits, v_deleted_revoked_tokens;
END;
$$;

-- 8. Row Level Security & Least-Privilege Grants
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_auth ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revoked_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.submissions, public.admin_auth, public.revoked_tokens, public.rate_limits
  FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.submissions, public.admin_auth, public.revoked_tokens, public.rate_limits
  TO service_role;

REVOKE EXECUTE ON FUNCTION public.check_and_increment_rate_limit(TEXT, INTEGER, INTEGER)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.reset_rate_limit(TEXT)
  FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_expired_security_records(INTEGER)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.check_and_increment_rate_limit(TEXT, INTEGER, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION public.reset_rate_limit(TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.cleanup_expired_security_records(INTEGER) TO service_role;
