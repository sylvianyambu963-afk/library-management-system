# Deployment Guide

## Backend (`api/`)
* Build command: `npm install && npx prisma generate && npm run build`
* Start command: `npx prisma migrate deploy && npm run start:prod`
* Env vars: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`

## Frontend (`client/`)
* Root directory: `client`
* Build command: `npm run build`
* Env vars: `VITE_API_URL`

## Issues Resolved
* Enabled CORS in NestJS for the deployed frontend origin.
* Added `client/vercel.json` SPA rewrite so `/books/:id` and `/bookings` work on page refresh.
