-- Per-villa Google title/description edited from the dashboard (Status Google).
-- Read and written only by the server (service role); RLS on with no policies.
CREATE TABLE IF NOT EXISTS public.villa_seo (
    slug TEXT PRIMARY KEY,
    focus_keyword TEXT NOT NULL,
    meta_title TEXT NOT NULL,
    meta_description TEXT NOT NULL,
    canonical_url TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.villa_seo ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.villa_seo FROM anon, authenticated;
GRANT ALL ON public.villa_seo TO service_role;
