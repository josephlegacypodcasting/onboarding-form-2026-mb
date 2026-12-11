-- Holds the SHA-256 hash of the secret used by the Sunday test submission
-- (GitHub Actions secret KEEPALIVE_SECRET). The raw secret is never stored here.
-- RLS on with no policies: only the service role (edge functions) can read it.
CREATE TABLE IF NOT EXISTS public.keepalive_config (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  secret_sha256 text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.keepalive_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.keepalive_config FROM anon, authenticated;
GRANT ALL ON public.keepalive_config TO service_role;

-- Set or rotate the hash with:
--   INSERT INTO public.keepalive_config (id, secret_sha256) VALUES (1, '<sha256 hex>')
--   ON CONFLICT (id) DO UPDATE SET secret_sha256 = EXCLUDED.secret_sha256, updated_at = now();
