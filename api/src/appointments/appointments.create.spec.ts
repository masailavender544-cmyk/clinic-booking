import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';

describe('AppointmentsService.create', () => {
  let prisma: any;
  let service: AppointmentsService;

  const doctor = { id: 1, userId: 9, workStart: '09:00', workEnd: '17:00' };
  const dto = { doctorId: 1, date: '2026-12-14', startTime: '10:00', reason: 'Headache' };

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-10T05:00:00.000Z'));
    prisma = {
      doctor: { findUnique: jest.fn().mockResolvedValue(doctor) },
      appointment: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 1, ...data })),
      },
    };
    service = new AppointmentsService(prisma);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('books a free slot and stores UTC times for Nairobi input', async () => {
    const result = await service.create(5, dto);
    expect(result.patientId).toBe(5);
    expect(result.startTime.toISOString()).toBe('2026-12-14T07:00:00.000Z');
    expect(result.endTime.toISOString()).toBe('2026-12-14T07:30:00.000Z');
  });

  it('returns 409 when the doctor is already booked', async () => {
    prisma.appointment.findFirst.mockResolvedValueOnce({ id: 99 });
    await expect(service.create(5, dto)).rejects.toThrow(ConflictException);
    expect(prisma.appointment.create).not.toHaveBeenCalled();
  });

  it('returns 409 when the patient already has an appointment at that time', async () => {
    prisma.appointment.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 98 });
    await expect(service.create(5, dto)).rejects.toThrow(ConflictException);
    expect(prisma.appointment.create).not.toHaveBeenCalled();
  });

  it('rejects a start time that is not on a half-hour boundary', async () => {
    await expect(service.create(5, { ...dto, startTime: '10:15' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects a time outside the doctor working hours', async () => {
    await expect(service.create(5, { ...dto, startTime: '17:00' })).rejects.toThrow(
      BadRequestException,
    );
    await expect(service.create(5, { ...dto, startTime: '08:30' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects a time in the past', async () => {
    await expect(service.create(5, { ...dto, date: '2026-12-09' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects an unknown doctor', async () => {
    prisma.doctor.findUnique.mockResolvedValue(null);
    await expect(service.create(5, dto)).rejects.toThrow(NotFoundException);
  });

  it('rejects a doctor booking an appointment with themselves', async () => {
    await expect(service.create(9, dto)).rejects.toThrow(BadRequestException);
  });
});