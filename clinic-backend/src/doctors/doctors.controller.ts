import { Controller, Get, Post } from '@nestjs/common';
import { DoctorsService } from './doctors.service';

@Controller('doctors')
export class DoctorsController {
  constructor(private doctorsService: DoctorsService) {}

  @Get()
  findAll() {
    return this.doctorsService.findAll();
  }

  @Get('available')
  findAvailable() {
    return this.doctorsService.findAvailable();
  }

  @Post('seed')
  seed() {
    return this.doctorsService.seedDoctors();
  }
}