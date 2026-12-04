# Campus Service Requests

A full-stack, student-built service request platform for reporting and tracking issues
across CUNY campuses. The project demonstrates a production-style React workflow,
serverless API design, persistent Postgres storage, administrator authentication, and
automated quality checks.

> **Important:** This is an educational portfolio project. It is not affiliated with
> CUNY or NYC 311 and is not monitored as an emergency service. Call 911 or campus
> Public Safety when immediate help is required.

## What it does

### Requester experience

- Search and select a CUNY campus
- Choose a category and validated subcategory
- Submit anonymously or provide contact information
- Receive a private, high-entropy tracking code
- View a status timeline without creating an account
- Use an accessible, responsive interface on mobile and desktop

### Staff experience

- Sign in through a server-validated, HTTP-only session cookie
- Review priority and standard requests
- Filter and search the request queue
- Change status and publish a timeline note
- Export the current view as CSV

### Engineering safeguards

- Zod validation at the API boundary
- Parameterized Postgres queries
- Same-origin checks for mutations
- Bcrypt administrator password hashing
- Honeypot spam field
- No contact data stored for anonymous submissions
- CI for linting, tests, frontend builds, API type checking, and production audits

## Architecture

```mermaid
flowchart LR
    Browser[React + TypeScript client]
    API[Vercel serverless functions]
    DB[(Neon Postgres)]
    Browser -->|HTTPS /api| API
    API -->|pooled DATABASE_URL| DB
```

| Layer | Technology |
| --- | --- |
| Client | React 19, React Router, TypeScript, Tailwind CSS |
| API | Vercel Node.js Functions, Zod |
| Data | Neon-compatible PostgreSQL |
| Authentication | Bcrypt password hash + signed HTTP-only JWT cookie |
| Quality | ESLint, Vitest, TypeScript, GitHub Actions, Dependabot |

## Local setup

Requirements: Node.js 20–26 and npm.

```bash
git clone https://github.com/jasonzop/cuny-311-app.git
cd cuny-311-app
npm install
cp .env.example .env.local
```

Create a Postgres database, copy its pooled connection string into `DATABASE_URL`,
then initialize it:

```bash
npm run db:migrate
```

Generate a password hash and place the result in `ADMIN_PASSWORD_HASH`:

```bash
npm run admin:hash -- "choose-a-long-unique-password"
```

Set `ADMIN_EMAIL` and a random `SESSION_SECRET` containing at least 32 characters.
For the complete API locally, run the project with Vercel CLI:

```bash
npx vercel dev
```

The frontend alone can be run with `npm run dev`.

## Deploying free on Vercel

Yes—the frontend and backend functions can run in the same Vercel project on the
Hobby plan. Persistent data must use an external database because function filesystems
are temporary.

1. Open the existing Vercel project.
2. Choose **Storage** → **Create Database** → **Neon** and select the free plan.
3. Connect the database to this project; confirm `DATABASE_URL` is available to
   Production and Preview environments.
4. Run [`database/schema.sql`](database/schema.sql) in the Neon SQL editor.
5. Add `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `SESSION_SECRET` under
   **Settings → Environment Variables**.
6. Redeploy after merging the feature branches into `main`.
7. Verify `/api/health`, submit a test request, track it, and update it in `/admin`.

See [the deployment checklist](docs/deployment.md) for detailed verification steps.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite frontend |
| `npx vercel dev` | Start the frontend and Vercel API locally |
| `npm run test` | Run unit tests |
| `npm run lint` | Run ESLint |
| `npm run build` | Build the production frontend |
| `npm run typecheck:api` | Type-check serverless functions |
| `npm run check` | Run the complete local quality gate |
| `npm run db:migrate` | Apply the Postgres schema |
| `npm run admin:hash -- "..."` | Generate an administrator password hash |

## Repository structure

```text
api/                 Vercel functions and server-only helpers
database/            Postgres schema
shared/              Catalog data shared by client and API
src/components/      Application shell
src/pages/           Reporting, tracking, and staff workflows
src/lib/             Typed browser API client
docs/ADR/            Architecture decisions
.github/workflows/   Continuous integration
```

## Known production follow-ups

This implementation is suitable for a portfolio demo and small controlled pilot. An
institutional launch would also require approved CUNY branding, rate limiting,
email notifications, attachment scanning, backups, observability, a data-retention
policy, accessibility testing with assistive technology, and institutional security
review.

## License

[MIT](LICENSE)
