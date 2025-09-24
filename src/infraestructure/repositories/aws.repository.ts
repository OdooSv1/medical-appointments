import { Injectable } from "@nestjs/common";
import { AppointmentRepository } from "../../domain/repositories/appointment.repository";
import { DynamoDBClient, PutItemCommand, QueryCommand, ScanCommand, UpdateItemCommand, UpdateItemCommandInput } from "@aws-sdk/client-dynamodb";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { Appointment, Schedule } from "../../domain/entities/appointments.entity";
import { EventBridgeClient, PutEventsCommand } from "@aws-sdk/client-eventbridge";
import { closeConnection, getConnection, initializeDatabase } from "../../common/db/mysql-connection";

@Injectable()
export class AWSRepositoryImpl implements AppointmentRepository {
    private readonly dynamoDBClient: DynamoDBClient;
    private readonly snsClient: SNSClient;
    private readonly eventBridgeClient: EventBridgeClient;
    private readonly schedulesTableName: string;
    private readonly appointmentsTableName: string;
    private readonly snsTopicArn: string;

    constructor() {
        const { APPOINTMENTS_TABLE_NAME = "", SCHEDULES_TABLE_NAME = "", SNS_TOPIC_ARN = "" } = process.env;

        this.schedulesTableName = SCHEDULES_TABLE_NAME;
        this.appointmentsTableName = APPOINTMENTS_TABLE_NAME;
        this.snsTopicArn = SNS_TOPIC_ARN;
        this.dynamoDBClient = new DynamoDBClient({ region: "us-east-2" });
        this.snsClient = new SNSClient({ region: "us-east-2" });
        this.eventBridgeClient = new EventBridgeClient({ region: "us-east-2" });
    }

    async searchScheduleById(scheduleId: number): Promise<Schedule[]> {
        const params = {
            TableName: this.schedulesTableName,
            KeyConditionExpression: "scheduleId = :scheduleId",
            ExpressionAttributeValues: {
                ":scheduleId": { N: scheduleId.toString() },
            }
        };

        try {
            const result = await this.dynamoDBClient.send(new QueryCommand(params));

            return result.Items as [] ?? [];
        } catch (error) {
            console.error("Error searching schedule:", error);
            throw error;
        }
    }

    async registerAppointment(data: Appointment): Promise<{ success: boolean }> {
        const params = {
            TableName: this.appointmentsTableName,
            Item: {
                appointmentId: { N: data.appointmentId.toString() },
                insuredId: { S: data.insuredId },
                scheduleId: { N: data.scheduleId.toString() },
                countryISO: { S: data.countryISO },
                status: { S: data.status }
            }
        }

        try {
            const result = await this.dynamoDBClient.send(new PutItemCommand(params));

            return { success:  result?.$metadata?.httpStatusCode === 200  };
        } catch (error) {
            console.error("Error registering appointment:", error);
            throw error;
        }
    }

    async searchAppointmentsByInsuredId(insuredId: string): Promise<Appointment[]> {
        const params = {
            TableName: this.appointmentsTableName,
            FilterExpression: "insuredId = :insuredId",
            ExpressionAttributeValues: {
                ":insuredId": { S: insuredId },
            }
        };

        try {
            const result = await this.dynamoDBClient.send(new ScanCommand(params));

            if(!result.Items || result.Count === 0) return [];

            const appointments = (result.Items).map((item) => (new Appointment(
                item.insuredId?.S ?? "",
                parseInt(item.scheduleId?.N ?? "0"),
                item.countryISO?.S as "PE" ?? "PE",
                parseInt(item.appointmentId?.N ?? "0"),
                item.status?.S as "pending" ?? "pending" ,
            )));

            return appointments;
        } catch (error) {
            console.error("Error searching schedule:", error);
            throw error;
        }
    }

    async notifyAppointmentCreation(data: Appointment): Promise<{ success: boolean }> {
        const message = {
            appointmentId: data.appointmentId,
            insuredId: data.insuredId,
            scheduleId: data.scheduleId,
            countryISO: data.countryISO,
            status: data.status,
        };

        const params = {
            TopicArn: this.snsTopicArn,
            Message: JSON.stringify(message),
            MessageAttributes: {
                countryISO: {
                    DataType: "String",
                    StringValue: data.countryISO,
                },
            },
            MessageGroupId: data.insuredId,
            MessageDeduplicationId: data.appointmentId.toString(),
        }

        try {
            const result = await this.snsClient.send(new PublishCommand(params));

            return { success:  result?.$metadata?.httpStatusCode === 200 };
        } catch (error) {
            console.error("Error publishing message:", error);
            throw error;
        }
    }

    async saveAppointment(data: Appointment): Promise<{ success: boolean; }> {
        try { 
            await initializeDatabase();

            const conn = await getConnection();
            const result = await conn.query(
                'INSERT INTO appointments (appointment_id, insured_id, country_iso, schedule_id, status) VALUES (?, ?, ?, ?, ?)',
                [data.appointmentId, data.insuredId, data.countryISO, data.scheduleId, "completed"]
            );

            return { success: (result as any)[0]?.affectedRows ? true : false };

        } catch (error) {
            console.error("Error saving appointment:", error);
            throw error;
        }
    }

    async notifyAppointmentStatusUpdate(appointmentId: Appointment["appointmentId"], status: Appointment['status'], insuredId: Appointment['insuredId']): Promise<{ success: boolean }> {
        const params = {
            Entries: [
                {
                    Source: "appointment.service",
                    DetailType: "UpdateAppointmentStatus",
                    Detail: JSON.stringify({ appointmentId, status, insuredId, uniqueId: crypto.randomUUID() }),
                    EventBusName: "default",
                },
            ],
        };
    
        try {
            const result = await this.eventBridgeClient.send(new PutEventsCommand(params));
            
            return { success: result.$metadata?.httpStatusCode === 200 };
        } catch (error) {
            console.error("Error notifying appointment status update:", error);
            throw error;
        }
    }

    async changeAppointmentStatus(appointmentId: Appointment["appointmentId"], status: Appointment["status"], insuredId: Appointment['insuredId']): Promise<{ success: boolean; }> {

        const params: UpdateItemCommandInput = {
            TableName: this.appointmentsTableName,
            Key: {
                appointmentId: { N: appointmentId.toString() },
                insuredId: { S: insuredId },
            },
            UpdateExpression: "SET #status = :status",
            ExpressionAttributeNames: {
                "#status": "status",
            },
            ExpressionAttributeValues: {
                ":status": { S: status },
            },
            ReturnValues: "UPDATED_NEW",
        };

        try {
            const result = await this.dynamoDBClient.send(new UpdateItemCommand(params));
    
            return { success: result.$metadata?.httpStatusCode === 200 };
        } catch (error) {
            console.error("Error updating appointment status:", error);
            throw error;
        }
    }
}