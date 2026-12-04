# Security policy

## Supported version

Only the latest deployment from the `main` branch is supported.

## Reporting a vulnerability

Do not open a public issue for a vulnerability that could expose submitted reports,
contact information, administrator sessions, or database credentials. Contact the
repository owner privately through GitHub instead.

## Data-safety boundaries

- Database credentials and session secrets belong in Vercel environment variables.
- Administrator passwords are stored only as bcrypt hashes.
- Anonymous requests do not store a name or email address.
- Tracking codes should be treated as private links.
- The app must not be used for emergencies, medical records, financial information,
  passwords, or government identifiers.

Before a real institutional rollout, add an approved data-retention policy, staff
access reviews, database backups, abuse-rate limiting, monitoring, and a formal
incident-response process.
