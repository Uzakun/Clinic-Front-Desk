import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Patient } from '../patients/entities/patient.entity';
import { PatientsService } from '../patients/patients.service';
import { CreateQueueDto } from './dto/create-queue.dto';
import { Priority, Queue, QueueStatus } from './entities/queue.entity';

@Injectable()
export class QueueService {
  constructor(
    @InjectRepository(Queue)
    private queueRepository: Repository<Queue>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    private patientsService: PatientsService,
  ) {}

  async addToQueue(createQueueDto: CreateQueueDto): Promise<Queue> {
    // Find or create patient
    let patient = await this.patientRepository.findOne({
      where: { name: createQueueDto.patientName },
    });

    if (!patient) {
      patient = await this.patientsService.create({
        name: createQueueDto.patientName,
      });
    }

    // Check if patient is already in queue
    const existingQueueEntry = await this.queueRepository.findOne({
      where: {
        patientId: patient.id,
        status: In([QueueStatus.WAITING, QueueStatus.WITH_DOCTOR]), // Fixed this line
      },
    });

    if (existingQueueEntry) {
      throw new BadRequestException('Patient is already in the queue');
    }

    // Get next queue number
    const lastQueueEntry = await this.queueRepository
      .createQueryBuilder('queue')
      .orderBy('queue.queueNumber', 'DESC')
      .getOne();
    
    const nextQueueNumber = lastQueueEntry ? lastQueueEntry.queueNumber + 1 : 1;

    // Create queue entry
    const queueEntry = this.queueRepository.create({
      patientId: patient.id,
      queueNumber: nextQueueNumber,
      priority: createQueueDto.priority || Priority.NORMAL,
      estimatedWaitTime: createQueueDto.estimatedWaitTime || 20,
    });

    const savedEntry = await this.queueRepository.save(queueEntry);
    
    // Return with patient relation loaded
    return await this.queueRepository.findOne({
      where: { id: savedEntry.id },
      relations: ['patient'],
    });
  }

  async findAll(): Promise<Queue[]> {
    return await this.queueRepository.find({
      relations: ['patient'],
      order: {
        priority: 'DESC',
        queueNumber: 'ASC',
      },
    });
  }

  async findActive(): Promise<Queue[]> {
    return await this.queueRepository.find({
      where: {
        status: In([QueueStatus.WAITING, QueueStatus.WITH_DOCTOR]), // Fixed this too
      },
      relations: ['patient'],
      order: {
        priority: 'DESC',
        queueNumber: 'ASC',
      },
    });
  }

  async updateStatus(id: number, status: QueueStatus): Promise<Queue> {
    const queueEntry = await this.queueRepository.findOne({
      where: { id },
      relations: ['patient'],
    });

    if (!queueEntry) {
      throw new NotFoundException(`Queue entry with ID ${id} not found`);
    }

    queueEntry.status = status;
    return await this.queueRepository.save(queueEntry);
  }

  async updatePriority(id: number, priority: string): Promise<Queue> {
    const queueEntry = await this.queueRepository.findOne({
      where: { id },
      relations: ['patient'],
    });

    if (!queueEntry) {
      throw new NotFoundException(`Queue entry with ID ${id} not found`);
    }

    // Convert string to Priority enum
    queueEntry.priority = priority as Priority;
    return await this.queueRepository.save(queueEntry);
  }

  async remove(id: number): Promise<void> {
    const result = await this.queueRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Queue entry with ID ${id} not found`);
    }
  }

  async getQueueStats() {
    const waiting = await this.queueRepository.count({ 
      where: { status: QueueStatus.WAITING } 
    });
    const withDoctor = await this.queueRepository.count({ 
      where: { status: QueueStatus.WITH_DOCTOR } 
    });
    const urgent = await this.queueRepository.count({ 
      where: { priority: Priority.URGENT } 
    });

    return {
      waiting,
      withDoctor,
      urgent,
      total: waiting + withDoctor,
    };
  }
}