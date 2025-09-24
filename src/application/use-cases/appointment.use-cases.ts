import { Injectable } from "@nestjs/common";
import { ChangeAppointmentStatusRequestDto, RegisterAppointmentRequestDto, SaveAppointmentRequestDto, SearchAppointmentsByInsuredIdRequestDto } from "../dto/appointment.dto";
import { AppointmentService } from "../../domain/services/appointment.service";
import { Appointment } from "../../domain/entities/appointments.entity";

@Injectable()
export class AppointmentUseCases {
    private readonly appointmentService: AppointmentService;

    constructor(appointmentService: AppointmentService) { 
        this.appointmentService = appointmentService;
    }

    async registerAppointment(payload: RegisterAppointmentRequestDto) {
        const { scheduleId, insuredId, countryISO } = payload;
        
        try {
            const schedule = await this.appointmentService.searchScheduleById(scheduleId);

            if(schedule.length === 0) {
                return { message: `El cronograma ${scheduleId} no existe` };
            }

            const appointment = new Appointment(insuredId, scheduleId, countryISO);

            const { success: statusRegister } = await this.appointmentService.registerAppointment(appointment);

            if(!statusRegister) throw new Error("Error registering appointment");

            const { success: statusNotify } = await this.appointmentService.notifyAppointmentCreation(appointment);

            if(!statusNotify) throw new Error("Error notifying appointment creation");

            return { message: `Cita número ${appointment.getAppointmentId()} registrada exitosamente` };

        } catch (error) {
            throw new Error("Error registering appointment");
        }
    }

    async searchAppointmentsByInsuredId(payload: SearchAppointmentsByInsuredIdRequestDto) {
        const { insuredId } = payload;

        try {
            const appointments = await this.appointmentService.searchAppointmentsByInsuredId(insuredId);

            return {
                message: `Se encontraron ${appointments.length} cita(s) para el asegurado ${insuredId}`,
                data: appointments
            }

        } catch (error) {
            throw new Error("Error searching appointments by insured ID");
        } 
    }

    async saveAppointment(payload: SaveAppointmentRequestDto) {
        try {
            const appointment = { ...payload }
            const { appointmentId, insuredId } = appointment;
            const { success: statusSave } = await this.appointmentService.saveAppointment(appointment as Appointment);


            if(!statusSave) {
                console.error(`Error saving appointment with ID: ${appointmentId}`);
                throw new Error("Error saving appointments");
            }

            const { success: statusNotify } = await this.appointmentService.notifyAppointmentStatusUpdate(appointmentId, "completed", insuredId);

            if(!statusNotify) {
                console.error(`Error notifying status update for appointment ID: ${appointmentId}`);
                throw new Error("Error saving appointments");
            }

            console.log(`Successfully saved appointment with ID: ${appointmentId}`);
        } catch (error) {
            throw new Error("Error saving appointments");
        }
    }

    async changeAppointmentStatus(payload: ChangeAppointmentStatusRequestDto) {
        const { appointmentId, status, insuredId } = payload;

        try {
            const { success } = await this.appointmentService.changeAppointmentStatus(appointmentId, status, insuredId);

            if(!success) {
                console.error(`Error changing status for appointment ID: ${appointmentId}`);
                throw new Error("Error changing appointment status");
            }

            console.log(`Successfully changed status for appointment ID: ${appointmentId} to ${status}`);
        } catch (error) {
            throw new Error("Error changing appointment status");
        }
    }
}