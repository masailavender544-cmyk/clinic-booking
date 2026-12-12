import { ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

export async function createTestApp() {
  process.env.JWT_SECRET = 'test-secret';
  const prisma: any = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn(),
    user: { findUnique: jest.fn(), update: jest.fn() },
    doctor: { findUnique: jest.fn(), findMany: jest.fn(), create: jest.fn() },
    appointment: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue(prisma)
    .compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();

  const jwt = new JwtService({ secret: 'test-secret' });
  const patientToken = jwt.sign({ sub: 5, email: 'patient@test.com', role: 'PATIENT' });
  const doctorToken = jwt.sign({ sub: 9, email: 'doctor@test.com', role: 'DOCTOR' });
  const adminToken = jwt.sign({ sub: 1, email: 'admin@test.com', role: 'ADMIN' });

  return { app, prisma, patientToken, doctorToken, adminToken };
}