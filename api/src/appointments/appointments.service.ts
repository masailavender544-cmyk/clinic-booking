import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import {
  SLOT_MINUTES,
  isInPast,
  isOnSlotBoundary,
  isWithinWorkingHours,
  toDate,
} from './slot-rules';

export interface AuthUser {
  userId: number;
  role: Role;
}

const INCLUDE = {
  patient: { select: { id: true, name: true } },
  doctor: { include: { user: { select: { id: true, name: true } } } },
};

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(patientId: number, dto: CreateAppointmentDto) {
    if (!isOnSlotBoundary(dto.startTime)) {
      throw new BadRequestException('Appointments start on the hour or the half hour');
    }
    const start = toDate(dto.date, dto.startTime);
    if (isNaN(start.getTime())) throw new BadRequestException('Invalid date');
    if (isInPast(start)) throw new BadRequestException('You cannot book a time in the past');

    const doctor = await this.prisma.doctor.findUnique({ where: { id: dto.doctorId } });
    if (!doctor) throw new NotFoundException('Doctor not found');
    if (doctor.userId === patientId) {
      throw new BadRequestException('You cannot book an appointment with yourself');
    }
    if (!isWithinWorkingHours(dto.startTime, doctor.workStart, doctor.workEnd)) {
      throw new BadRequestException("That time is outside the doctor's working hours");
    }

    const end = new Date(start.getTime() + SLOT_MINUTES * 60 * 1000);
    const overlap = { status: 'BOOKED' as const, startTime: { lt: end }, endTime: { gt: start } };

    const doctorBusy = await this.prisma.appointment.findFirst({
      where: { doctorId: doctor.id, ...overlap },
    });
    if (doctorBusy) throw new ConflictException('This doctor is already booked at that time');

    const patientBusy = await this.prisma.appointment.findFirst({
      where: { patientId, ...overlap },
    });
    if (patientBusy) throw new ConflictException('You already have an appointment at that time');

    return this.prisma.appointment.create({
      data: {
        patientId,
        doctorId: doctor.id,
        startTime: start,
        endTime: end,
        reason: dto.reason,
      },
    });
  }

  findMine(user: AuthUser) {
    const where =
      user.role === Role.DOCTOR
        ? { doctor: { userId: user.userId } }
        : { patientId: user.userId };
    return this.prisma.appointment.findMany({
      where,
      include: INCLUDE,
      orderBy: { startTime: 'asc' },
    });
  }

  findAll() {
    return this.prisma.appointment.findMany({
      include: INCLUDE,
      orderBy: { startTime: 'desc' },
    });
  }

  async cancel(id: number, user: AuthUser) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: { doctor: true },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');

    const allowed =
      user.role === Role.ADMIN ||
      appointment.patientId === user.userId ||
      appointment.doctor.userId === user.userId;
    if (!allowed) throw new ForbiddenException('You cannot cancel this appointment');
    if (appointment.status !== 'BOOKED') {
      throw new BadRequestException('Only booked appointments can be cancelled');
    }

    return this.prisma.appointment.update({ where: { id }, data: { status: 'CANCELLED' } });
  }

  async complete(id: number, user: AuthUser, notes?: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: { doctor: true },
    });
    if (!appointment) throw new NotFoundException('Appointment not found');
    if (appointment.doctor.userId !== user.userId) {
      throw new ForbiddenException('Only the assigned doctor can complete this appointment');
    }
    if (appointment.status !== 'BOOKED') {
      throw new BadRequestException('Only booked appointments can be completed');
    }

    return this.prisma.appointment.update({
      where: { id },
      data: { status: 'COMPLETED', notes },
    });
  }
}