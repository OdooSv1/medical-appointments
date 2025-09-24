import { AppointmentModule } from "./appointment.module";
import { NestFactory } from "@nestjs/core";
import { AppointmentController } from "./controllers/appointment.controller";
import { INestApplicationContext } from "@nestjs/common";
import { ZodError } from "zod";

let appContext: INestApplicationContext;

function extractSqsName(record: any): string {
    const arnParts = record.eventSourceARN.split(':');
    return arnParts[arnParts.length - 1];
}

async function bootstrap() {
    if (!appContext) {
        appContext = await NestFactory.createApplicationContext(AppointmentModule);
    }
    return appContext.get(AppointmentController);
}

export async function handler(event: any): Promise<any> {
    const appointmentController = await bootstrap();

    if (event.requestContext && event.requestContext.http && event.requestContext.http.method) {
        try {
            if (event.requestContext.http.method === "POST") {
                const body = JSON.parse(event.body);
                const result = await appointmentController.registerAppointment(body);
                return {
                    statusCode: 200,
                    body: JSON.stringify(result)
                };
            }
    
            if (event.requestContext.http.method === "GET" && event.queryStringParameters.insuredId) {
                const result = await appointmentController.searchAppointmentsByInsuredId(event.queryStringParameters);
                return {
                    statusCode: 200,
                    body: JSON.stringify(result)
                };
            }
        } catch (error) {
            if(error instanceof ZodError) {
                const messages = JSON.parse(error.message).map(err => err.message);
                return { statusCode: 400, body: JSON.stringify({ messages }) };
            }
            return { statusCode: 500, body: JSON.stringify({ message: "Error interno del servidor" }) };
        }
    }

    if (event.Records && event.Records[0].eventSource === 'aws:sqs' && Array.isArray(event.Records)) {
        const records = event.Records;
        const payload = records.map((record: any) => JSON.parse(record.body));
        const origin = extractSqsName(records[0]);

        if(origin === "appointment_sqs_pe.fifo" || origin === "appointment_sqs_cl.fifo") {
            return await appointmentController.saveAppointment(payload[0]);
        } else if(origin === "appointment_sqs.fifo") {
            return await appointmentController.changeAppointmentStatus(payload[0].detail);
        }

    }

    return { statusCode: 400, body: JSON.stringify({ message: "Evento no soportado" }) };
}