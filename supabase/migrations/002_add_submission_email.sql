-- Non-destructive migration: add nullable email column to public.submissions
-- Existing petition records without an email continue to work seamlessly.
ALTER TABLE public.submissions
  ADD COLUMN IF NOT EXISTS email TEXT;
