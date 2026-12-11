import * as request from 'supertest';
import { createTestApp } from './setup';

jest.setTimeout(30000);

function futureDate(): string {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

describe('Appointments (e2e)', () => {
  let ctx: Awaited<ReturnType<typeof createTestApp>>;
  const doctor = { id: 1, userId: 9, workStart: '09:00', workEnd: '17:00' };
  const body = () => ({ doctorId: 1, date: futureDate(), startTime: '10:00', reason: 'Headache' });

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  beforeEach(() => {
    ctx.prisma.doctor.findUnique.mockResolvedValue(doctor);
    ctx.prisma.appointment.findFirst.mockResolvedValue(null);
    ctx.prisma.appointment.create.mockResolvedValue({ id: 1 });
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('returns 401 without a token', async () => {
    await request(ctx.app.getHttpServer()).post('/appointments').send(body()).expect(401);
  });

  it('returns 403 when a doctor tries to book', async () => {
    await request(ctx.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', `Bearer ${ctx.doctorToken}`)
      .send(body())
      .expect(403);
  });

  it('books an appointment for a patient (201)', async () => {
    await request(ctx.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', `Bearer ${ctx.patientToken}`)
      .send(body())
      .expect(201);
  });

  it('returns 409 when the doctor is already booked', async () => {
    ctx.prisma.appointment.findFirst.mockResolvedValue({ id: 99 });
    await request(ctx.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', `Bearer ${ctx.patientToken}`)
      .send(body())
      .expect(409);
  });

  it('returns 400 for a malformed time', async () => {
    await request(ctx.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', `Bearer ${ctx.patientToken}`)
      .send({ ...body(), startTime: '25:99' })
      .expect(400);
  });

  it('returns 400 for a time that is not on a half-hour boundary', async () => {
    await request(ctx.app.getHttpServer())
      .post('/appointments')
      .set('Authorization', `Bearer ${ctx.patientToken}`)
      .send({ ...body(), startTime: '10:15' })
      .expect(400);
  });
});