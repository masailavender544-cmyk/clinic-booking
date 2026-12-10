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
    space: { findUnique: jest.fn() },
    booking: { findFirst: jest.fn(), create: jest.fn(), findMany: jest.fn() },
    borrowRequest: { findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
  };

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue(prisma)
    .compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.init();

  const jwt = new JwtService({ secret: 'test-secret' });
  const memberToken = jwt.sign({ sub: 1, email: 'member@test.com', role: 'MEMBER' });
  const adminToken = jwt.sign({ sub: 2, email: 'admin@test.com', role: 'ADMIN' });

  return { app, prisma, memberToken, adminToken };
}
