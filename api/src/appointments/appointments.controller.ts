import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../jwt-auth.guard';
import { RolesGuard } from '../roles.guard';
import { Roles } from '../roles.decorator';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { CompleteAppointmentDto } from './dto/complete-appointment.dto';

@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}

  @Post()
  @Roles(Role.PATIENT)
  create(@Req() req: any, @Body() dto: CreateAppointmentDto) {
    return this.appointments.create(req.user.userId, dto);
  }

  @Get('mine')
  mine(@Req() req: any) {
    return this.appointments.findMine(req.user);
  }

  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.appointments.findAll();
  }

  @Patch(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.appointments.cancel(id, req.user);
  }

  @Patch(':id/complete')
  @Roles(Role.DOCTOR)
  complete(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: any,
    @Body() dto: CompleteAppointmentDto,
  ) {
    return this.appointments.complete(id, req.user, dto.notes);
  }
}