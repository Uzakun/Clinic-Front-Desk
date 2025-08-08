export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface Doctor {
  id: number;
  name: string;
  specialization: string;
  status: 'available' | 'busy' | 'off_duty';
  gender?: string;
  location?: string;
  phone?: string;
  email?: string;
  createdAt: string;
}

export interface Patient {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  dateOfBirth?: string;
  address?: string;
  createdAt: string;
}

export interface QueueEntry {
  id: number;
  patientId: number;
  queueNumber: number;
  priority: 'normal' | 'urgent';
  status: 'waiting' | 'with_doctor' | 'completed';
  arrivalTime: string;
  estimatedWaitTime: number;
  patient: Patient;
}

export interface Appointment {
  id: number;
  patientId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  duration: number;
  status: 'booked' | 'completed' | 'cancelled' | 'rescheduled';
  notes?: string;
  patient: Patient;
  doctor: Doctor;
  createdAt: string;
}