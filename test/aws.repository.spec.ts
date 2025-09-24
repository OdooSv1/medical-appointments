import { AWSRepositoryImpl } from '../src/infraestructure/repositories/aws.repository';
import { Appointment, Schedule } from '../src/domain/entities/appointments.entity';

// Mock AWS SDK clients
jest.mock('@aws-sdk/client-dynamodb', () => ({
  DynamoDBClient: jest.fn(() => ({
    send: jest.fn()
  })),
  PutItemCommand: jest.fn(),
  QueryCommand: jest.fn(),
  ScanCommand: jest.fn(),
  UpdateItemCommand: jest.fn()
}));

jest.mock('@aws-sdk/client-sns', () => ({
  SNSClient: jest.fn(() => ({
    send: jest.fn()
  })),
  PublishCommand: jest.fn()
}));

jest.mock('@aws-sdk/client-eventbridge', () => ({
  EventBridgeClient: jest.fn(() => ({
    send: jest.fn()
  })),
  PutEventsCommand: jest.fn()
}));

jest.mock('../src/common/db/mysql-connection', () => ({
  initializeDatabase: jest.fn(),
  getConnection: jest.fn(),
  closeConnection: jest.fn()
}));

describe('AWSRepositoryImpl', () => {
  let repository: AWSRepositoryImpl;
  let mockDynamoClient: any;
  let mockSNSClient: any;
  let mockEventBridgeClient: any;
  let mockMySQLConnection: any;

  beforeEach(() => {
    // Reset environment variables
    process.env.APPOINTMENTS_TABLE_NAME = 'test-appointments';
    process.env.SCHEDULES_TABLE_NAME = 'test-schedules';
    process.env.SNS_TOPIC_ARN = 'arn:aws:sns:us-east-2:123456789012:test-topic';

    // Mock AWS clients
    const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
    const { SNSClient } = require('@aws-sdk/client-sns');
    const { EventBridgeClient } = require('@aws-sdk/client-eventbridge');
    const { initializeDatabase, getConnection } = require('../src/common/db/mysql-connection');

    mockDynamoClient = { send: jest.fn() };
    mockSNSClient = { send: jest.fn() };
    mockEventBridgeClient = { send: jest.fn() };
    mockMySQLConnection = { query: jest.fn() };

    DynamoDBClient.mockReturnValue(mockDynamoClient);
    SNSClient.mockReturnValue(mockSNSClient);
    EventBridgeClient.mockReturnValue(mockEventBridgeClient);
    getConnection.mockResolvedValue(mockMySQLConnection);

    repository = new AWSRepositoryImpl();
  });

  describe('searchScheduleById', () => {
    it('should return schedules from DynamoDB', async () => {
      const mockSchedules = [
        {
          scheduleId: { N: '100' },
          centerId: { N: '4' },
          specialtyId: { N: '3' },
          medicId: { N: '4' },
          date: { S: '2024-01-30T12:30:00Z' }
        }
      ];

      mockDynamoClient.send.mockResolvedValue({
        Items: mockSchedules
      });

      const result = await repository.searchScheduleById(100);

      expect(mockDynamoClient.send).toHaveBeenCalled();
      expect(result).toEqual(mockSchedules);
    });

    it('should return empty array when no schedules found', async () => {
      mockDynamoClient.send.mockResolvedValue({
        Items: undefined
      });

      const result = await repository.searchScheduleById(999);

      expect(result).toEqual([]);
    });

    it('should handle DynamoDB errors', async () => {
      mockDynamoClient.send.mockRejectedValue(new Error('DynamoDB error'));

      await expect(repository.searchScheduleById(100)).rejects.toThrow('DynamoDB error');
    });
  });

  describe('registerAppointment', () => {
    it('should register appointment in DynamoDB', async () => {
      const appointment = new Appointment('01234', 100, 'PE');
      mockDynamoClient.send.mockResolvedValue({
        $metadata: { httpStatusCode: 200 }
      });

      const result = await repository.registerAppointment(appointment);

      expect(mockDynamoClient.send).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });

    it('should handle registration failure', async () => {
      const appointment = new Appointment('01234', 100, 'PE');
      mockDynamoClient.send.mockResolvedValue({
        $metadata: { httpStatusCode: 400 }
      });

      const result = await repository.registerAppointment(appointment);

      expect(result).toEqual({ success: false });
    });
  });

  describe('searchAppointmentsByInsuredId', () => {
    it('should return appointments for insured', async () => {
      const mockAppointments = [
        {
          appointmentId: { N: '12345' },
          insuredId: { S: '01234' },
          scheduleId: { N: '100' },
          countryISO: { S: 'PE' },
          status: { S: 'completed' }
        }
      ];

      mockDynamoClient.send.mockResolvedValue({
        Items: mockAppointments,
        Count: 1
      });

      const result = await repository.searchAppointmentsByInsuredId('01234');

      expect(mockDynamoClient.send).toHaveBeenCalled();
      expect(result).toHaveLength(1);
      expect(result[0]).toBeInstanceOf(Appointment);
    });

    it('should return empty array when no appointments found', async () => {
      mockDynamoClient.send.mockResolvedValue({
        Items: undefined,
        Count: 0
      });

      const result = await repository.searchAppointmentsByInsuredId('99999');

      expect(result).toEqual([]);
    });
  });

  describe('notifyAppointmentCreation', () => {
    it('should publish message to SNS', async () => {
      const appointment = new Appointment('01234', 100, 'PE');
      mockSNSClient.send.mockResolvedValue({
        $metadata: { httpStatusCode: 200 }
      });

      const result = await repository.notifyAppointmentCreation(appointment);

      expect(mockSNSClient.send).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });

    it('should handle SNS publish failure', async () => {
      const appointment = new Appointment('01234', 100, 'PE');
      mockSNSClient.send.mockResolvedValue({
        $metadata: { httpStatusCode: 400 }
      });

      const result = await repository.notifyAppointmentCreation(appointment);

      expect(result).toEqual({ success: false });
    });
  });

  describe('saveAppointment', () => {
    it('should save appointment to MySQL', async () => {
      const appointment = new Appointment('01234', 100, 'PE', 12345, 'pending');
      const { initializeDatabase, getConnection } = require('../src/common/db/mysql-connection');

      mockMySQLConnection.query.mockResolvedValue([{ affectedRows: 1 }]);

      const result = await repository.saveAppointment(appointment);

      expect(initializeDatabase).toHaveBeenCalled();
      expect(getConnection).toHaveBeenCalled();
      expect(mockMySQLConnection.query).toHaveBeenCalledWith(
        'INSERT INTO appointments (appointment_id, insured_id, country_iso, schedule_id, status) VALUES (?, ?, ?, ?, ?)',
        [12345, '01234', 'PE', 100, 'completed']
      );
      expect(result).toEqual({ success: true });
    });

    it('should handle MySQL save failure', async () => {
      const appointment = new Appointment('01234', 100, 'PE', 12345, 'pending');
      const { initializeDatabase, getConnection } = require('../src/common/db/mysql-connection');

      mockMySQLConnection.query.mockResolvedValue([{ affectedRows: 0 }]);

      const result = await repository.saveAppointment(appointment);

      expect(result).toEqual({ success: false });
    });
  });

  describe('notifyAppointmentStatusUpdate', () => {
    it('should send event to EventBridge', async () => {
      mockEventBridgeClient.send.mockResolvedValue({
        $metadata: { httpStatusCode: 200 }
      });

      const result = await repository.notifyAppointmentStatusUpdate(12345, 'completed', '01234');

      expect(mockEventBridgeClient.send).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });

    it('should handle EventBridge send failure', async () => {
      mockEventBridgeClient.send.mockResolvedValue({
        $metadata: { httpStatusCode: 400 }
      });

      const result = await repository.notifyAppointmentStatusUpdate(12345, 'completed', '01234');

      expect(result).toEqual({ success: false });
    });
  });

  describe('changeAppointmentStatus', () => {
    it('should update appointment status in DynamoDB', async () => {
      mockDynamoClient.send.mockResolvedValue({
        $metadata: { httpStatusCode: 200 }
      });

      const result = await repository.changeAppointmentStatus(12345, 'completed', '01234');

      expect(mockDynamoClient.send).toHaveBeenCalled();
      expect(result).toEqual({ success: true });
    });

    it('should handle status update failure', async () => {
      mockDynamoClient.send.mockResolvedValue({
        $metadata: { httpStatusCode: 400 }
      });

      const result = await repository.changeAppointmentStatus(12345, 'completed', '01234');

      expect(result).toEqual({ success: false });
    });
  });
});


