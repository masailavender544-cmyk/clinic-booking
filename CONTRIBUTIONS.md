# Contributions

This capstone was completed **individually**. Solo submission was approved by the instructor.

## Team member

**Name:** LAVENDER MASAI

Because the project was solo, this entry covers all four roles: Team Lead, Backend Lead, Frontend Lead, and QA & Deployment Lead.

### Backend
- Designed the Prisma schema: users with a `Role` enum (`PATIENT`, `DOCTOR`, `ADMIN`), doctors with working hours, and appointments with a status enum
- Adapted the JWT authentication and role guards from my earlier library project to the clinic roles
- Built the doctors module: admin creates doctors, public list and the available-slots endpoint
- Built the appointments module with the booking rules: half-hour slots, working hours, no past times, doctor conflict and patient conflict (`409`), and permissions for cancelling and completing

### Frontend
- Built the React app: login and register, doctor list, the slot picker and booking form, and the My appointments page with cancel and complete
- Wrote a shared stylesheet for a consistent, responsive interface

### Testing
- Wrote 29 unit tests (slot rules and the appointments service) with a mocked Prisma client
- Wrote 12 e2e tests with Supertest covering `401`, `403`, `201`, `409`, `400` and public routes

### Deployment and QA
- Created a new Neon database, deployed the API on Render and the frontend on Vercel
- Diagnosed and fixed deployment problems (see DEPLOYMENT.md)
- Ran the regression pass through registering, logging in, booking, conflict detection, cancelling and completing

### Git workflow
- Worked on feature branches and merged them into `main` with pull requests

