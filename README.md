# Valley Rush

Official product discovery, categories, careers, and policy website for **Valleyrush Hub Private Limited** (`CIN: U47912JK2026PTC020102`), connecting households within 20 km of Bandipora Main Market (PIN 193502) to local shops via the official mobile app (`com.valleyrush.customer`).

## Local Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and configure:
   - `NEXT_PUBLIC_SITE_URL` (set to `https://valleyrush.shop` in production)
   - `SESSION_SECRET` (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` (20+ chars with uppercase, lowercase, number, and symbol for empty production databases)
3. Start development server with `npm run dev` and open `http://localhost:3000`.

## Infrastructure & Scaling Options

- **Database**: Uses SQLite in `data/` locally (`SQLITE_PATH`); set `DATABASE_URL` for PostgreSQL / Supabase in production (see `supabase/schema.sql`).
- **Cache**: Supports Redis via `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` or `REDIS_URL`, with bounded in-memory LRU fallback.
- **Email & Uploads**: Configure `RESEND_API_KEY` + `EMAIL_FROM` for optional verification/reset emails, `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` for remote admin uploads, and `NEXT_PUBLIC_CDN_URL` for static asset CDN delivery.

## Verification

- `npx tsc --noEmit`
- `npm run lint`
- `npm run audit:deps`
- `npm run build`
- `npm test` (runs end-to-end verification against `http://127.0.0.1:3100`, configurable via `VERIFY_BASE_URL`)
