import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CompleteAppointmentDto {
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}