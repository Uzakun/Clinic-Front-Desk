import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor, DoctorStatus } from './entities/doctor.entity';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
  ) {}

  async findAll(): Promise<Doctor[]> {
    return await this.doctorRepository.find({
      relations: ['appointments'],
    });
  }

  async findAvailable(): Promise<Doctor[]> {
    return await this.doctorRepository.find({
      where: { status: DoctorStatus.AVAILABLE },
    });
  }

  async seedDoctors() {
    const existingDoctors = await this.doctorRepository.count();
    if (existingDoctors === 0) {
      const doctors = [
        {
          name: 'Dr. Smith',
          specialization: 'General Practice',
          gender: 'male' as any,
          status: 'available' as any,
        },
        {
          name: 'Dr. Johnson',
          specialization: 'Pediatrics',
          gender: 'female' as any,
          status: 'busy' as any,
        },
        {
          name: 'Dr. Lee',
          specialization: 'Cardiology',
          gender: 'male' as any,
          status: 'off_duty' as any,
        },
        {
          name: 'Dr. Patel',
          specialization: 'Dermatology',
          gender: 'female' as any,
          status: 'available' as any,
        },
      ];

      for (const doctorData of doctors) {
        const doctor = this.doctorRepository.create(doctorData);
        await this.doctorRepository.save(doctor);
      }
      console.log('✅ Sample doctors seeded successfully');
    }
  }
}