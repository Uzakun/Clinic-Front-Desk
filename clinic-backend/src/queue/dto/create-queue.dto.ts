import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { Priority } from '../entities/queue.entity';

export class CreateQueueDto {
  @IsString()
  @IsNotEmpty()
  patientName: string;

  @IsEnum(Priority)
  @IsOptional()
  priority?: Priority;

  @IsNumber()
  @IsOptional()
  estimatedWaitTime?: number;
}