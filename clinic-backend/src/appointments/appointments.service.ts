import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Patient } from '../patients/entities/patient.entity';
import { PatientsService } from '../patients/patients.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { Appointment, AppointmentStatus } from './entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(Doctor)
    private doctorRepository: Repository<Doctor>,
    private patientsService: PatientsService,
  ) {}

  async create(createAppointmentDto: CreateAppointmentDto): Promise<Appointment> {
    // Find or create patient
    let patient = await this.patientRepository.findOne({
      where: { name: createAppointmentDto.patientName },
    });

    if (!patient) {
      patient = await this.patientsService.create({
        name: createAppointmentDto.patientName,
      });
    }

    // Verify doctor exists
    const doctor = await this.doctorRepository.findOne({
      where: { id: createAppointmentDto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${createAppointmentDto.doctorId} not found`);
    }

    // Check for conflicting appointments
    const conflictingAppointment = await this.appointmentRepository.findOne({
      where: {
        doctorId: createAppointmentDto.doctorId,
        appointmentDate: new Date(createAppointmentDto.appointmentDate),
        appointmentTime: createAppointmentDto.appointmentTime,
        status: AppointmentStatus.BOOKED,
      },
    });

    if (conflictingAppointment) {
      throw new BadRequestException('Doctor is not available at this time slot');
    }

    const appointment = this.appointmentRepository.create({
      patientId: patient.id,
      doctorId: createAppointmentDto.doctorId,
      appointmentDate: new Date(createAppointmentDto.appointmentDate),
      appointmentTime: createAppointmentDto.appointmentTime,
      duration: createAppointmentDto.duration || 30,
      notes: createAppointmentDto.notes,
    });

    return await this.appointmentRepository.save(appointment);
  }

  async findAll(): Promise<Appointment[]> {
    return await this.appointmentRepository.find({
      relations: ['patient', 'doctor'],
      order: { appointmentDate: 'ASC', appointmentTime: 'ASC' },
    });
  }

  async findByDate(date: string): Promise<Appointment[]> {
    return await this.appointmentRepository.find({
      where: { appointmentDate: new Date(date) },
      relations: ['patient', 'doctor'],
      order: { appointmentTime: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id },
      relations: ['patient', 'doctor'],
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    return appointment;
  }

  async update(id: number, updateData: Partial<CreateAppointmentDto & { status: AppointmentStatus }>): Promise<Appointment> {
    const appointment = await this.findOne(id);

    if (updateData.appointmentDate) {
      appointment.appointmentDate = new Date(updateData.appointmentDate);
    }

    Object.assign(appointment, updateData);
    return await this.appointmentRepository.save(appointment);
  }

  async cancel(id: number): Promise<Appointment> {
    return await this.update(id, { status: AppointmentStatus.CANCELLED });
  }

  async complete(id: number): Promise<Appointment> {
    return await this.update(id, { status: AppointmentStatus.COMPLETED });
  }

  async remove(id: number): Promise<void> {
    const result = await this.appointmentRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }
  }

  async getAppointmentStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAppointments = await this.appointmentRepository.count({
      where: { appointmentDate: today },
    });

    const bookedAppointments = await this.appointmentRepository.count({
      where: { status: AppointmentStatus.BOOKED },
    });

    const completedAppointments = await this.appointmentRepository.count({
      where: { status: AppointmentStatus.COMPLETED },
    });

    return {
      today: todayAppointments,
      booked: bookedAppointments,
      completed: completedAppointments,
    };
  }
}