# SDG 4 Community Library & Study Space Portal

Aligned with **UN Sustainable Development Goal 4 (Quality Education)**, this app provides book catalog search/filtering, a localStorage-backed reading list (with merge sync on login), JWT login/register, conflict-checked study space booking, borrow request management, and overdue fine calculation.

## Live URLs
* Frontend: `https://your-client-url.vercel.app`
* Backend: `https://your-api-url.onrender.com`

## Setup
1. Backend (`api/`): set `DATABASE_URL` in `api/.env`, run `npm install && npx prisma migrate dev && npm run start:dev`.
2. Frontend (`client/`): `client/.env` has `VITE_API_URL=http://localhost:3000`, run `npm install && npm run dev`.
3. Tests (`api/`): run `npm test` and `npm run test:e2e`.

## Screenshots
Add screenshots in `docs/screenshots/` and embed them here before submitting.
