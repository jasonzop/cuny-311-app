# Vercel deployment checklist

## Provision storage

1. In the Vercel project, open **Storage**.
2. Install the Neon Postgres integration using its free plan.
3. Select the same region as the Vercel Functions when possible.
4. Connect Production and Preview environments.
5. In Neon, run `database/schema.sql` in the SQL editor.

## Configure secrets

Set these Vercel environment variables for Production and Preview:

- `DATABASE_URL`: pooled Postgres connection string supplied by Neon
- `ADMIN_EMAIL`: the single portfolio administrator email
- `ADMIN_PASSWORD_HASH`: bcrypt hash from `npm run admin:hash -- "password"`
- `SESSION_SECRET`: cryptographically random string of at least 32 characters

Never set `ADMIN_PASSWORD_HASH` to a plain-text password and never prefix these values
with `VITE_`; Vite-prefixed variables are exposed to browsers.

## Deploy and verify

1. Merge the tested branches into `main`.
2. Confirm the Vercel build completes.
3. Open `/api/health` and confirm a JSON `status: ok` response.
4. Submit a non-sensitive test request.
5. Save its tracking code and confirm `/track` displays it.
6. Sign in at `/admin`, update the status, and confirm the public timeline changes.
7. Delete the test row in Neon if it should not remain in the demo data.

## Before sharing publicly

- Replace or obtain permission for institutional branding.
- Configure a custom domain and HTTPS redirect.
- Add rate limiting before accepting public traffic.
- Set a retention schedule for reporter contact information.
- Document who can access the staff account.
- Enable database backups and monitoring.
