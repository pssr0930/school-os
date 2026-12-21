BEGIN;
CREATE TABLE IF NOT EXISTS public.portal_credentials (
  profile_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  password_hash text NOT NULL CHECK (password_hash ~ '^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$')
);
ALTER TABLE public.portal_credentials ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.portal_credentials FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.portal_credentials TO service_role;
NOTIFY pgrst, 'reload schema';
COMMIT;
