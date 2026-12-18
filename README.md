# WASL | وَصْل

Mobile-first global directory and organizer for WhatsApp communities.

## Current app
- Arabic RTL interface with English toggle.
- Search and filters by category, country, city, and language.
- Local favorites and personal group organizer.
- Group detail, rules, local demo rating, and report flow.
- Sample cards are clearly labeled and have no fabricated invite links.

## Backend foundation
- Vercel serverless API: `GET/POST /api/groups` and `POST /api/reports`.
- PostgreSQL schema: `db/migrations/001_wasl_directory.sql`.
- Public listing returns only admin-approved groups.
- New submissions are stored as pending; the API never auto-verifies or auto-features a group.
- Invite URLs are validated to use the official `https://chat.whatsapp.com/` host.
- Reports are stored for review.

## Required deployment setup
1. Create a dedicated Neon project for WASL (do not reuse another app's database).
2. Apply `db/migrations/001_wasl_directory.sql` to its database.
3. Add `DATABASE_URL` to the WASL Vercel project's Production and Preview environments.
4. Redeploy.

The API deliberately returns HTTP 503 until `DATABASE_URL` is configured. No database credentials are committed to this repository.

## Important limitations
- Admin authentication and moderation dashboard are not implemented yet. Do not approve or feature submissions automatically.
- Scheduled invite-link checks are not enabled. WhatsApp does not provide a reliable public check for group capacity; a failed external request must not be treated as proof that a group is full.
- Ratings remain local to the browser until authenticated, abuse-resistant voting is implemented.
- WASL does not read WhatsApp private messages or join groups automatically.

## Run
`npm install`, `npm run dev`; build with `npm run build`.
