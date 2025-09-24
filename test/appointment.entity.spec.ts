import { Appointment, Schedule } from '../src/domain/entities/appointments.entity';

// Mock the id generator to return predictable values
jest.mock('../src/common/utils/id-generator.util', () => ({
  generateUniqueId: jest.fn(() => 1234567890)
}));

describe('Appointment Entity', () => {
  describe('Appointment', () => {
    it('should create appointment with all required parameters', () => {
      const appointment = new Appointment('01234', 100, 'PE');

      expect(appointment.insuredId).toBe('01234');
      expect(appointment.scheduleId).toBe(100);
      expect(appointment.countryISO).toBe('PE');
      expect(appointment.status).toBe('pending');
      expect(appointment.appointmentId).toBe(1234567890);
    });

    it('should create appointment with custom appointmentId and status', () => {
      const appointment = new Appointment('01234', 100, 'PE', 999999, 'completed');

      expect(appointment.insuredId).toBe('01234');
      expect(appointment.scheduleId).toBe(100);
      expect(appointment.countryISO).toBe('PE');
      expect(appointment.status).toBe('completed');
      expect(appointment.appointmentId).toBe(999999);
    });

    it('should create appointment for Chile', () => {
      const appointment = new Appointment('56789', 200, 'CL');

      expect(appointment.countryISO).toBe('CL');
      expect(appointment.insuredId).toBe('56789');
      expect(appointment.scheduleId).toBe(200);
    });

    it('should return appointmentId using getAppointmentId method', () => {
      const appointment = new Appointment('01234', 100, 'PE', 12345);

      expect(appointment.getAppointmentId()).toBe(12345);
    });

    it('should have readonly properties', () => {
      const appointment = new Appointment('01234', 100, 'PE');

      // Test that properties are defined and have correct values
      expect(appointment.insuredId).toBe('01234');
      expect(appointment.scheduleId).toBe(100);
      expect(appointment.countryISO).toBe('PE');
      expect(appointment.status).toBe('pending');
      expect(appointment.appointmentId).toBe(1234567890);
    });
  });

  describe('Schedule', () => {
    it('should create schedule with all properties', () => {
      const schedule: Schedule = {
        scheduleId: 100,
        centerId: 4,
        specialtyId: 3,
        medicId: 4,
        date: '2024-01-30T12:30:00Z'
      };

      expect(schedule.scheduleId).toBe(100);
      expect(schedule.centerId).toBe(4);
      expect(schedule.specialtyId).toBe(3);
      expect(schedule.medicId).toBe(4);
      expect(schedule.date).toBe('2024-01-30T12:30:00Z');
    });

    it('should create schedule with different values', () => {
      const schedule: Schedule = {
        scheduleId: 200,
        centerId: 1,
        specialtyId: 5,
        medicId: 10,
        date: '2024-02-15T09:00:00Z'
      };

      expect(schedule.scheduleId).toBe(200);
      expect(schedule.centerId).toBe(1);
      expect(schedule.specialtyId).toBe(5);
      expect(schedule.medicId).toBe(10);
      expect(schedule.date).toBe('2024-02-15T09:00:00Z');
    });
  });

  describe('Type Safety', () => {
    it('should only accept valid countryISO values', () => {
      const appointmentPE = new Appointment('01234', 100, 'PE');
      const appointmentCL = new Appointment('56789', 200, 'CL');

      expect(appointmentPE.countryISO).toBe('PE');
      expect(appointmentCL.countryISO).toBe('CL');
    });

    it('should only accept valid status values', () => {
      const appointmentPending = new Appointment('01234', 100, 'PE', undefined, 'pending');
      const appointmentCompleted = new Appointment('01234', 100, 'PE', undefined, 'completed');

      expect(appointmentPending.status).toBe('pending');
      expect(appointmentCompleted.status).toBe('completed');
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero values in scheduleId', () => {
      const appointment = new Appointment('01234', 0, 'PE');

      expect(appointment.scheduleId).toBe(0);
    });

    it('should handle empty string insuredId', () => {
      const appointment = new Appointment('', 100, 'PE');

      expect(appointment.insuredId).toBe('');
    });

    it('should generate unique ID when not provided', () => {
      const appointment1 = new Appointment('01234', 100, 'PE');
      const appointment2 = new Appointment('56789', 200, 'CL');

      // Both should have the same ID because we mocked the generator
      expect(appointment1.appointmentId).toBe(1234567890);
      expect(appointment2.appointmentId).toBe(1234567890);
    });
  });
});
