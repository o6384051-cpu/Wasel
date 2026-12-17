# WASL | وَصْل

Mobile-first global directory and organizer for WhatsApp communities.

## MVP
- Arabic RTL interface with English toggle.
- Search, category and country filters.
- Demo group cards clearly labeled as samples.
- Local favorites and group organizer.
- Group submission form stored only in local preview state.
- External WhatsApp invite links when supplied.

## Boundaries
This app does not read WhatsApp messages, scrape private groups, or automate joining. In-app conversation access requires an official supported WhatsApp integration and explicit permissions. Demo entries are not real groups and contain no fabricated invite links.

## Run
Install dependencies with npm install, then run npm run dev. Build with npm run build.

## Next production steps
Authentication, database-backed listings and favorites, moderation, abuse reporting, invite-link validation, rate limits, and localization.