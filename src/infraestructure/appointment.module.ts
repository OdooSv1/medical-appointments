import { Module } from "@nestjs/common";
import { AppointmentController } from "./controllers/appointment.controller";    
import { AppointmentUseCases } from "../application/use-cases/appointment.use-cases";
import { AppointmentService } from "../domain/services/appointment.service";
import { AWSRepositoryImpl } from "./repositories/aws.repository";

@Module({
    controllers: [AppointmentController],
    providers: [
        AppointmentUseCases,
        AppointmentService,
        {
            provide: 'AppointmentRepository',
            useClass: AWSRepositoryImpl, 
        }
    ],
})
export class AppointmentModule {}
