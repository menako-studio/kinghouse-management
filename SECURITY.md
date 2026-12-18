# Security Policy

This repository is public. It must never contain secrets, credentials, guest/owner data or database dumps.

## Reporting a vulnerability
Use GitHub's **Report a vulnerability** (Security tab → private advisory). Please do not open public issues for security problems.

## Rules for contributors
- All secrets (Supabase service role key, `CRON_SECRET`, API keys) live only in Vercel / Supabase environment settings, never in git.
- Only `*.example` env files with placeholder values may be committed.
- Admin and cron endpoints must verify auth server-side (`lib/auth-server`).
- Supabase tables must keep Row Level Security enabled.

## Admin login and rate limits
- Admin sessions last 12 hours. To sign everyone out immediately, raise `AUTH_SESSION_VERSION` in Vercel and redeploy.
- Rate limits for login, the lead form and availability are shared across serverless instances through the Supabase function `rate_limit_hit`. Run `supabase/migrations/20261218_rate_limits.sql` once in the SQL Editor; until then each instance counts on its own, which is much weaker.
- When Supabase is configured and a write fails, the ERP and blog APIs answer 502/500. They no longer save to instance memory and report success.
