# Clinic App

Clinic management practice project: patients and appointments with role-based access.

## Features
- Login with JWT in an httpOnly cookie
- Roles: admin, doctor, reception
- Patient management
- Appointment booking with double-booking protection
- Appointment status tracking

## Stack
React (Vite), Node.js, Express, Prisma, PostgreSQL (Docker)

## Run locally
1. `docker compose up -d`
2. In `backend`, create `.env` with `DATABASE_URL` and `JWT_SECRET`
3. `npm install`, `npx prisma migrate dev`, `npx prisma generate`
4. `node scripts/create-admin.js <email> <password>`
5. `node server.js`
6. In `frontend`: `npm install`, `npm run dev`