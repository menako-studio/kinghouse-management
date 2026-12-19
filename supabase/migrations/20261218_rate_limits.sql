-- ==============================================================================
-- Shared rate limiter for login, lead form and availability — run ONCE in the
-- Supabase SQL Editor. Until it runs, the API falls back to a per-instance
-- in-memory limiter (which serverless instances do not share).
--
-- Fixed window per key. Only the server (service_role) can call it.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.rate_limits (
    key          TEXT PRIMARY KEY,
    hits         INTEGER NOT NULL,
    window_start TIMESTAMPTZ NOT NULL
);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rate_limits FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.rate_limit_hit(p_key TEXT, p_max INTEGER, p_window_seconds INTEGER)
RETURNS TABLE (allowed BOOLEAN, remaining INTEGER, reset_in INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_hits   INTEGER;
    v_start  TIMESTAMPTZ;
BEGIN
    -- Opportunistic cleanup keeps the table tiny without a cron job.
    IF random() < 0.02 THEN
        DELETE FROM public.rate_limits WHERE window_start < now() - interval '1 day';
    END IF;

    INSERT INTO public.rate_limits AS r (key, hits, window_start)
    VALUES (p_key, 1, now())
    ON CONFLICT (key) DO UPDATE
        SET hits = CASE WHEN r.window_start < now() - make_interval(secs => p_window_seconds) THEN 1 ELSE r.hits + 1 END,
            window_start = CASE WHEN r.window_start < now() - make_interval(secs => p_window_seconds) THEN now() ELSE r.window_start END
    RETURNING r.hits, r.window_start INTO v_hits, v_start;

    allowed   := v_hits <= p_max;
    remaining := GREATEST(0, p_max - v_hits);
    reset_in  := GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_start + make_interval(secs => p_window_seconds) - now())))::INTEGER);
    RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.rate_limit_hit(TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rate_limit_hit(TEXT, INTEGER, INTEGER) TO service_role;
