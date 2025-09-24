import { Controller } from "@nestjs/common";
import { AppointmentUseCases } from "../../application/use-cases/appointment.use-cases";
import { ChangeAppointmentStatusRequestDto, RegisterAppointmentRequestDto, SaveAppointmentRequestDto, SearchAppointmentsByInsuredIdRequestDto } from "../../application/dto/appointment.dto";
import { RegisterAppointmentSchema, SearchAppointmentsByInsuredIdSchema } from "../validations/appointment.validation";

@Controller()
export class AppointmentController{
    private readonly appointmentUseCases: AppointmentUseCases;

    constructor(appointmentUseCases: AppointmentUseCases){
        this.appointmentUseCases = appointmentUseCases;
    }

    async registerAppointment(payload: RegisterAppointmentRequestDto) {
        RegisterAppointmentSchema.parse(payload);
        return await this.appointmentUseCases.registerAppointment(payload);
    }

    async searchAppointmentsByInsuredId(payload: SearchAppointmentsByInsuredIdRequestDto) {
        SearchAppointmentsByInsuredIdSchema.parse(payload);
        return await this.appointmentUseCases.searchAppointmentsByInsuredId(payload);
    }

    async saveAppointment(payload: SaveAppointmentRequestDto) {
        await this.appointmentUseCases.saveAppointment(payload);
    }

    async changeAppointmentStatus(payload: ChangeAppointmentStatusRequestDto) {
        await this.appointmentUseCases.changeAppointmentStatus(payload);
    }
}