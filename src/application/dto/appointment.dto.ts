import { Appointment } from "../../domain/entities/appointments.entity";

export class RegisterAppointmentRequestDto {
  insuredId: string;
  scheduleId: number; 
  countryISO: 'PE' | 'CL';
}

export class SearchAppointmentsByInsuredIdRequestDto { 
  insuredId: string;
}

export class SaveAppointmentRequestDto extends Appointment {}

export class ChangeAppointmentStatusRequestDto {
  appointmentId: Appointment['appointmentId'];
  status: Appointment['status'];
  insuredId: Appointment['insuredId'];
}