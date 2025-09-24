import { Appointment, Schedule } from "../entities/appointments.entity";

interface AppointmentRepository {
    searchScheduleById(scheduleId: number): Promise<Schedule[] | []>;
    registerAppointment(data: Appointment): Promise<{ success: boolean }>;
    searchAppointmentsByInsuredId(insuredId: string): Promise<Appointment[]>;
    notifyAppointmentCreation(data: Appointment): Promise<{ success: boolean }>;
    saveAppointment(data: Appointment): Promise<{ success: boolean }>;
    notifyAppointmentStatusUpdate(appointmentId: Appointment['appointmentId'], status: Appointment['status'], insuredId: Appointment['insuredId']): Promise<{ success: boolean }>;
    changeAppointmentStatus(appointmentId: Appointment['appointmentId'], status: Appointment['status'], insuredId: Appointment['insuredId']): Promise<{ success: boolean }>;
}
export { AppointmentRepository };