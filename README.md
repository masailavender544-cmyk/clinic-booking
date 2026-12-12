# CareSlot: Clinic Appointment Booking

A full-stack web app where patients find a doctor, see free time slots and book an appointment online, doctors manage their appointments, and admins register doctors.

**Live app:** https://clinic-booking-psi-liard.vercel.app
**Live API:** https://clinic-booking-4szq.onrender.com

> The API runs on a free Render instance that sleeps when idle. The first request after a quiet period can take about a minute.

## Sustainable Development Goal

**SDG 3: Good Health and Well-being.** Booking online with live availability means patients spend less time queuing and phoning, double bookings are prevented, and clinics can use doctors' time better. That makes basic care easier to reach.

## Features

- **Accounts and roles:** register and log in with JWT. Roles are `PATIENT` (default), `DOCTOR` and `ADMIN`
- **Doctor directory:** a public list of doctors with specialty, bio and working hours
- **Available slots (advanced feature):** pick a doctor and a date and see every 30-minute slot, with taken and past slots disabled
- **Booking with server-side rules:** half-hour slots only, inside the doctor's working hours, never in the past, and no double booking of a doctor (`409`) or of a patient (`409`)
- **My appointments:** patients and doctors see their appointments with status badges, and can cancel booked ones
- **Doctor actions:** a doctor can mark an appointment completed and add notes
- **Admin API:** an admin turns a registered user into a doctor with set working hours
- **Time zones:** times are stored in UTC and the clinic works in Nairobi time (UTC+3)

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | NestJS, Passport JWT, class-validator |
| Database | PostgreSQL (Neon), Prisma ORM |
| Testing | Jest, Supertest |
| Hosting | Vercel (frontend), Render (API), Neon (database) |

## Project structure

```
api/      NestJS API, Prisma schema and migrations, unit and e2e tests
client/   React frontend
```

## Setup (local)

### Prerequisites
Node.js 20 or newer, npm, and a PostgreSQL database (a free Neon project works).

### 1. API
```bash
cd api
npm install
```
Create `api/.env`:
```
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require"
JWT_SECRET="a-long-random-string"
PORT=3000
```
Apply the migrations and start the API:
```bash
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

### 2. Frontend
```bash
cd client
npm install
```
Create `client/.env`:
```
VITE_API_URL=http://localhost:3000
```
```bash
npm run dev
```
Open http://localhost:5173.

### 3. Create a doctor
Every new account is a `PATIENT`. To add a doctor:
1. Register the doctor's account on the site.
2. Make an admin: in your database's SQL editor run `UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@example.com';` and log in again.
3. Send `POST /doctors` with the admin token and a body like `{ "userId": 2, "specialty": "General practice", "bio": "Family doctor" }`. This sets the user's role to `DOCTOR`. The optional `workStart` and `workEnd` (`HH:mm`) default to 09:00 and 17:00.

## API overview

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Public |
| GET | `/doctors`, `/doctors/:id` | Public |
| GET | `/doctors/:id/slots?date=YYYY-MM-DD` | Public |
| POST | `/doctors` | Admin |
| POST | `/appointments` | Patient (`409` on a conflict) |
| GET | `/appointments/mine` | Patient or doctor |
| GET | `/appointments` | Admin |
| PATCH | `/appointments/:id/cancel` | The patient, the doctor or an admin |
| PATCH | `/appointments/:id/complete` | The assigned doctor |

## Testing

```bash
cd api
npx jest            # 29 unit tests
npm run test:e2e    # 12 e2e tests
```

- **Unit tests:** the slot rules (30-minute boundary, working hours, overlap, past times, Nairobi time conversion, slot generation) and the appointments service (successful booking, doctor conflict, patient conflict, bad times, unknown doctor, cancel and complete permissions). Prisma is mocked.
- **E2E tests:** `401` without a token, `403` when the wrong role calls a route, `201` on a valid booking, `409` on a conflict, `400` on malformed input, and public routes staying public.

## Screenshots

| Page | Screenshot |
|---|---|
| Doctor list | ![Doctors](docs/screenshots/doctors-list.png) |
| Slot picker | ![Slot picker](docs/screenshots/slot-picker.png) |
| Booking confirmed | ![Booking confirmed](docs/screenshots/booking-success.png) |
| My appointments | ![My appointments](docs/screenshots/my-appointments.png) |
| Tests passing | ![Tests](docs/screenshots/tests-passing.png) |

## Known limitations

- Doctors are created through the admin API, as there is no admin screen for it yet
- The clinic has a single fixed slot length (30 minutes)
- The free Render instance sleeps when idle, so the first request can be slow

## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md): how the app was deployed and the problems solved along the way
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md): who built what