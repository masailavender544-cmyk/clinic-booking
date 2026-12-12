import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { AppointmentsService } from './appointments.service';

describe('AppointmentsService cancel and complete', () => {
  let prisma: any;
  let service: AppointmentsService;

  const booked = {
    id: 1,
    patientId: 5,
    status: 'BOOKED',
    doctor: { userId: 9 },
  };

  beforeEach(() => {
    prisma = {
      appointment: {
        findUnique: jest.fn().mockResolvedValue(booked),
        update: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 1, ...data })),
      },
    };
    service = new AppointmentsService(prisma);
  });

  describe('cancel', () => {
    it('lets the patient cancel their own appointment', async () => {
      const result = await service.cancel(1, { userId: 5, role: Role.PATIENT });
      expect(result.status).toBe('CANCELLED');
    });

    it('lets the doctor and an admin cancel it', async () => {
      await expect(service.cancel(1, { userId: 9, role: Role.DOCTOR })).resolves.toBeDefined();
      await expect(service.cancel(1, { userId: 1, role: Role.ADMIN })).resolves.toBeDefined();
    });

    it('forbids another patient from cancelling', async () => {
      await expect(service.cancel(1, { userId: 77, role: Role.PATIENT })).rejects.toThrow(
        ForbiddenException,
      );
      expect(prisma.appointment.update).not.toHaveBeenCalled();
    });

    it('only cancels booked appointments', async () => {
      prisma.appointment.findUnique.mockResolvedValue({ ...booked, status: 'COMPLETED' });
      await expect(service.cancel(1, { userId: 5, role: Role.PATIENT })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('returns 404 for an unknown appointment', async () => {
      prisma.appointment.findUnique.mockResolvedValue(null);
      await expect(service.cancel(1, { userId: 5, role: Role.PATIENT })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('complete', () => {
    it('lets the assigned doctor complete it and save notes', async () => {
      const result = await service.complete(1, { userId: 9, role: Role.DOCTOR }, 'Prescribed rest');
      expect(result.status).toBe('COMPLETED');
      expect(result.notes).toBe('Prescribed rest');
    });

    it('forbids a different doctor from completing it', async () => {
      await expect(service.complete(1, { userId: 10, role: Role.DOCTOR })).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('only completes booked appointments', async () => {
      prisma.appointment.findUnique.mockResolvedValue({ ...booked, status: 'CANCELLED' });
      await expect(service.complete(1, { userId: 9, role: Role.DOCTOR })).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});