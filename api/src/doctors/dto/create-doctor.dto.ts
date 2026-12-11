import { IsInt, IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateDoctorDto {
  @Type(() => Number)
  @IsInt()
  userId!: number;

  @IsString()
  @MinLength(2)
  specialty!: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @Matches(TIME, { message: 'workStart must be HH:mm' })
  workStart?: string;

  @IsOptional()
  @Matches(TIME, { message: 'workEnd must be HH:mm' })
  workEnd?: string;
}