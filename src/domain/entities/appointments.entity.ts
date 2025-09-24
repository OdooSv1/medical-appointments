import { generateUniqueId } from "../../common/utils/id-generator.util";

type countryISO = "PE" | "CL";

type status = "pending" | "completed";

export class Appointment {
  public readonly appointmentId: number;
  public readonly insuredId: string;
  public readonly scheduleId: Schedule['scheduleId'];
  public readonly countryISO: countryISO;
  public readonly status: status;

  constructor(insuredId: string, scheduleId: Schedule['scheduleId'], countryISO: countryISO, appointmentId?: number, status?: status) {
    this.appointmentId = appointmentId ?? generateUniqueId();
    this.insuredId = insuredId;
    this.scheduleId = scheduleId;
    this.countryISO = countryISO;
    this.status = status ?? "pending";
  }

  public getAppointmentId(): number {
    return this.appointmentId;
  }
}

export class Schedule {
  scheduleId: number;
  centerId: number;
  specialtyId: number;
  medicId: number;
  date: string;
}
