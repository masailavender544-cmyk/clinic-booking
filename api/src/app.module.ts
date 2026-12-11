import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth.module';
import { DoctorsModule } from './doctors/doctors.module';

@Module({
  imports: [PrismaModule, AuthModule, DoctorsModule],
})
export class AppModule {}