# WFH Attendance

A web app for work-from-home attendance. Employees log in and clock in with a photo as proof. HRD admins manage employee data and monitor attendance (view only).

## Tech stack

- **Backend:** NestJS (monorepo, microservices over TCP), TypeScript
- **Database:** MySQL, one database per service, accessed with Prisma 7
- **Frontend:** React, Vite, TypeScript, Tailwind CSS, React Router, TanStack Query
- **Auth:** JWT with role-based access (EMPLOYEE, HRD_ADMIN)

## Architecture

```
React (5173)
     | HTTP
API Gateway (3000)  --  JWT, roles, photo upload, Swagger at /docs
     | TCP
 +---+------------------+
 |                      |
Employee service     Attendance service
(4001, employee_db)  (4002, attendance_db)
```

- The gateway is the only public API. It validates tokens and roles, then calls the services.
- The attendance service stores only `employee_id`. The gateway adds employee names to the monitoring view.
- The clock-in date and time are set by the server (Asia/Jakarta date), not by the browser.
- Each employee can clock in once per day.

## Prerequisites

- Node.js 24 LTS (24.11 or newer)
- MySQL 8 running locally

## Setup

1. Create the databases:

   ```bash
   mysql -u root -p -e "CREATE DATABASE employee_db; CREATE DATABASE attendance_db;"
   ```

2. Backend:

   ```bash
   cd backend
   npm install
   cp .env.example .env     # Windows: copy .env.example .env
   ```

   Edit `.env` and set your MySQL password and a JWT secret. Then generate the Prisma clients, run the migrations and seed the first admin:

   ```bash
   npm run db:setup
   ```

3. Frontend:

   ```bash
   cd frontend
   npm install
   cp .env.example .env     # Windows: copy .env.example .env
   ```

## Run

Start MySQL first, then run the backend from `backend/`:

```bash
npm run start:all
```

(This starts the employee service, attendance service and gateway together. Or run each one in its own terminal: `npx nest start employee-service --watch`, `npx nest start attendance-service --watch`, `npm run start:dev`.)

Then the frontend from `frontend/`:

```bash
npm run dev
```

- App: http://localhost:5173
- API docs (Swagger): http://localhost:3000/docs

## Default admin (created by the seed)

| Email            | Password  |
| ---------------- | --------- |
| hrd@company.test | Admin123! |

Log in as the admin, create employees under **Employees**, then log in as an employee to clock in.

## Features

**Employee:** log in, clock in with a photo and optional notes, view own attendance history.

**HRD admin:** add and edit employees, activate or deactivate them, view all attendance records (filter by date) with photos.

## API overview

| Method     | Path                                 | Access                                  |
| ---------- | ------------------------------------ | --------------------------------------- |
| POST       | /auth/login                          | Public                                  |
| GET        | /auth/me                             | Logged in                               |
| GET, POST  | /employees                           | HRD                                     |
| GET, PATCH | /employees/:id                       | HRD                                     |
| POST       | /attendance/clock-in                 | Logged in (multipart: `photo`, `notes`) |
| GET        | /attendance/me/today, /attendance/me | Logged in                               |
| GET        | /attendance?date=YYYY-MM-DD          | HRD                                     |

## Notes and limitations

- Employees are deactivated instead of deleted, to keep attendance history intact.
- Photos are saved on local disk (`backend/uploads`) and served by URL. Filenames are random, but the files are not behind authentication.
- Only JPG, PNG and WEBP photos up to 5 MB are accepted.
- A deactivated employee's existing token stays valid until it expires (8 hours).
- `allowPublicKeyRetrieval` is enabled for local MySQL. Use TLS in production.
- Clock-out is not implemented, because the brief did not ask for it.
