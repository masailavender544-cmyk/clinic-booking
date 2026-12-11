import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { generateSlots, isInPast, toDate } from '../appointments/slot-rules';

@Injectable()
export class DoctorsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDoctorDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
      include: { doctorProfile: true },
    });
    if (!user) throw new NotFoundException('User not found');
    if (user.role === 'ADMIN') throw new BadRequestException('An admin cannot be a doctor');
    if (user.doctorProfile) throw new ConflictException('This user is already a doctor');

    const workStart = dto.workStart ?? '09:00';
    const workEnd = dto.workEnd ?? '17:00';
    if (workEnd <= workStart) {
      throw new BadRequestException('workEnd must be after workStart');
    }

    const [doctor] = await this.prisma.$transaction([
      this.prisma.doctor.create({
        data: {
          userId: dto.userId,
          specialty: dto.specialty,
          bio: dto.bio,
          workStart,
          workEnd,
        },
      }),
      this.prisma.user.update({ where: { id: dto.userId }, data: { role: 'DOCTOR' } }),
    ]);
    return doctor;
  }

  findAll() {
    return this.prisma.doctor.findMany({
      include: { user: { select: { id: true, name: true } } },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true } } },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }

  async slots(id: number, date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) {
      throw new BadRequestException('date must be YYYY-MM-DD');
    }
    const doctor = await this.findOne(id);

    const dayStart = toDate(date, '00:00');
    if (isNaN(dayStart.getTime())) throw new BadRequestException('Invalid date');
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

    const booked = await this.prisma.appointment.findMany({
      where: {
        doctorId: id,
        status: 'BOOKED',
        startTime: { gte: dayStart, lt: dayEnd },
      },
      select: { startTime: true },
    });
    const bookedTimes = new Set(booked.map((b) => b.startTime.getTime()));
    const now = new Date();

    return {
      doctorId: id,
      date,
      slots: generateSlots(doctor.workStart, doctor.workEnd).map((time) => {
        const start = toDate(date, time);
        return {
          time,
          available: !bookedTimes.has(start.getTime()) && !isInPast(start, now),
        };
      }),
    };
  }
}