# Deployment

| Part | Host | Address |
|---|---|---|
| Database | Neon (PostgreSQL) | private connection string |
| API (`api/`) | Render web service | https://clinic-booking-4szq.onrender.com |
| Frontend (`client/`) | Vercel | https://clinic-booking-psi-liard.vercel.app |

Both services deploy automatically from the `main` branch of the GitHub repository.

## 1. Database (Neon)

1. Created a free Neon project for this app and turned **Connection pooling** off to get the direct connection string (`?sslmode=require`).
2. Put it in `api/.env` as `DATABASE_URL`.
3. Created the tables with `npx prisma migrate dev --name init`.

## 2. API on Render

1. New, then Web Service, connected the GitHub repository.
2. Settings:
   - **Root Directory:** `api`
   - **Build Command:** `npm install --include=dev && npx prisma generate && rm -f tsconfig.build.tsbuildinfo && npm run build`
   - **Start Command:** `npx prisma migrate deploy && node dist/main`
   - **Instance type:** Free
3. Environment variables: `DATABASE_URL` (the direct Neon string) and `JWT_SECRET` (a long random value). `PORT` is set by Render.
4. Checked the deploy by opening `/doctors` on the live address.

CORS is enabled in `main.ts`, so the frontend can call the API.

## 3. Frontend on Vercel

1. Imported the repository and set **Root Directory** to `client` (framework preset: Vite), using the free plan.
2. Added the environment variable `VITE_API_URL` set to the Render address, with no trailing slash. Vite reads it at build time, so changing it needs a redeploy.
3. `client/vercel.json` rewrites every route to `index.html`, so refreshing a page such as `/login` does not return a 404.

## 4. First doctor in production

The first admin was created with a SQL update in Neon's SQL editor, then the doctor was created through the admin API (see the README).

## Issues and how they were resolved

| Problem | Cause | Fix |
|---|---|---|
| Prisma `P1012`: line 1 of `schema.prisma` is invalid | Writing the file from Windows PowerShell added a hidden byte-order mark | Re-saved the file as UTF-8 without BOM |
| `Cannot find module dist/main` | A stale `tsbuildinfo` cache made the compiler skip writing the build output | Deleted `dist` and the cache file; the Render build command now removes the cache before building |
| `P1001 Can't reach database server` | The pooled Neon address would not connect | Switched to the direct (non-pooled) connection string |
| `EADDRINUSE :::3000` | An old copy of the API was still running | Found the process with `netstat` and stopped it |
| `Cannot POST /doctors` (404) | `DoctorsModule` was not imported in `AppModule` | Added the module to `app.module.ts` |
| `EPERM` on `prisma generate` (Windows) | A running Node process locked the Prisma engine file | Stopped all Node processes, then regenerated |
| Render build failed: `yarnnpm: command not found` | The Build Command box was pre-filled with `yarn` and the real command was appended to it | Cleared the box completely before pasting the command |
| Login code failed to compile against the new schema | The copied auth code set `role` to a plain string, but the schema uses a `Role` enum | Rewrote the auth service to use the enum default (`PATIENT`) |
| Frontend said `Failed to fetch` | An old Vite process started before `client/.env` existed and never read `VITE_API_URL` | Stopped the old process and restarted Vite |
| Vercel offered a paid Pro trial | The team screen defaulted to a paid plan | Used the free plan |

## Known production behaviour

- The free Render instance spins down after inactivity, so the first request can take about a minute.
- Migrations run on every start with `prisma migrate deploy`, which only applies pending migrations.