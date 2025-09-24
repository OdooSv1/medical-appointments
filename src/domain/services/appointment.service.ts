import { Inject } from "@nestjs/common";
import { AppointmentRepository } from "../repositories/appointment.repository";
import { Appointment, Schedule } from "../entities/appointments.entity";

export class AppointmentService {
  private readonly appointmentRepository: AppointmentRepository;

  constructor(@Inject('AppointmentRepository') appointmentRepository: AppointmentRepository) {
    this.appointmentRepository = appointmentRepository;
  }

  async searchScheduleById(scheduleId: number): Promise<Schedule[]> {
    return await this.appointmentRepository.searchScheduleById(scheduleId);
  }

  async registerAppointment(appointment: Appointment): Promise<{ success: boolean }> {
    return await this.appointmentRepository.registerAppointment(appointment);
  }

  async searchAppointmentsByInsuredId(insuredId: string): Promise<Appointment[]> {
    return await this.appointmentRepository.searchAppointmentsByInsuredId(insuredId);
  }
  
  async notifyAppointmentCreation(appointment: Appointment): Promise<{ success: boolean }> {
    return await this.appointmentRepository.notifyAppointmentCreation(appointment);
  }

  async saveAppointment(appointment: Appointment): Promise<{ success: boolean }> {
    return await this.appointmentRepository.saveAppointment(appointment);
  }

  async notifyAppointmentStatusUpdate(appointment: Appointment['appointmentId'], status: Appointment['status'], insuredId: Appointment['insuredId']): Promise<{ success: boolean }> {
    return await this.appointmentRepository.notifyAppointmentStatusUpdate(appointment, status, insuredId);
  }

  async changeAppointmentStatus(appointmentId: Appointment['appointmentId'], status: Appointment['status'], insuredId: Appointment['insuredId']): Promise<{ success: boolean }> {
    return await this.appointmentRepository.changeAppointmentStatus(appointmentId, status, insuredId);
  }
}