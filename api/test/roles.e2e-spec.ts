import * as request from 'supertest';
import { createTestApp } from './setup';

jest.setTimeout(30000);

describe('Roles and public routes (e2e)', () => {
  let ctx: Awaited<ReturnType<typeof createTestApp>>;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  beforeEach(() => {
    ctx.prisma.appointment.findMany.mockResolvedValue([]);
    ctx.prisma.doctor.findMany.mockResolvedValue([]);
  });

  afterAll(async () => {
    await ctx.app.close();
  });

  it('GET /appointments is 403 for a patient and 200 for an admin', async () => {
    await request(ctx.app.getHttpServer())
      .get('/appointments')
      .set('Authorization', `Bearer ${ctx.patientToken}`)
      .expect(403);
    await request(ctx.app.getHttpServer())
      .get('/appointments')
      .set('Authorization', `Bearer ${ctx.adminToken}`)
      .expect(200);
  });

  it('GET /appointments/mine is 200 for a patient', async () => {
    await request(ctx.app.getHttpServer())
      .get('/appointments/mine')
      .set('Authorization', `Bearer ${ctx.patientToken}`)
      .expect(200);
  });

  it('PATCH /appointments/1/complete is 403 for a patient', async () => {
    await request(ctx.app.getHttpServer())
      .patch('/appointments/1/complete')
      .set('Authorization', `Bearer ${ctx.patientToken}`)
      .send({})
      .expect(403);
  });

  it('POST /doctors is 401 without a token and 403 for a patient', async () => {
    await request(ctx.app.getHttpServer()).post('/doctors').send({}).expect(401);
    await request(ctx.app.getHttpServer())
      .post('/doctors')
      .set('Authorization', `Bearer ${ctx.patientToken}`)
      .send({ userId: 2, specialty: 'GP' })
      .expect(403);
  });

  it('GET /doctors is public', async () => {
    await request(ctx.app.getHttpServer()).get('/doctors').expect(200);
  });

  it('GET /doctors/1/slots returns 400 for a bad date', async () => {
    await request(ctx.app.getHttpServer()).get('/doctors/1/slots?date=nonsense').expect(400);
  });
});