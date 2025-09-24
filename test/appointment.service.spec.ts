import { AppointmentService } from '../src/domain/services/appointment.service';
import { AppointmentRepository } from '../src/domain/repositories/appointment.repository';
import { Appointment, Schedule } from '../src/domain/entities/appointments.entity';

jest.mock('../src/domain/repositories/appointment.repository');

describe('AppointmentService', () => {
  let service: AppointmentService;
  let mockRepository: jest.Mocked<AppointmentRepository>;

  beforeEach(() => {
    mockRepository = {
      searchScheduleById: jest.fn(),
      registerAppointment: jest.fn(),
      searchAppointmentsByInsuredId: jest.fn(),
      notifyAppointmentCreation: jest.fn(),
      saveAppointment: jest.fn(),
      notifyAppointmentStatusUpdate: jest.fn(),
      changeAppointmentStatus: jest.fn(),
    } as jest.Mocked<AppointmentRepository>;

    service = new AppointmentService(mockRepository);
  });

  describe('searchScheduleById', () => {
    it('should return schedules from repository', async () => {
      const mockSchedules: Schedule[] = [
        {
          scheduleId: 100,
          centerId: 4,
          specialtyId: 3,
          medicId: 4,
          date: '2024-01-30T12:30:00Z'
        }
      ];

      mockRepository.searchScheduleById.mockResolvedValue(mockSchedules);

      const result = await service.searchScheduleById(100);

      expect(mockRepository.searchScheduleById).toHaveBeenCalledWith(100);
      expect(result).toEqual(mockSchedules);
    });

    it('should return empty array when no schedules found', async () => {
      mockRepository.searchScheduleById.mockResolvedValue([]);

      const result = await service.searchScheduleById(999);

      expect(result).toEqual([]);
    });
  });

  describe('registerAppointment', () => {
    it('should register appointment successfully', async () => {
      const appointment = new Appointment('01234', 100, 'PE');
      mockRepository.registerAppointment.mockResolvedValue({ success: true });

      const result = await service.registerAppointment(appointment);

      expect(mockRepository.registerAppointment).toHaveBeenCalledWith(appointment);
      expect(result).toEqual({ success: true });
    });

    it('should handle registration failure', async () => {
      const appointment = new Appointment('01234', 100, 'PE');
      mockRepository.registerAppointment.mockResolvedValue({ success: false });

      const result = await service.registerAppointment(appointment);

      expect(result).toEqual({ success: false });
    });
  });

  describe('searchAppointmentsByInsuredId', () => {
    it('should return appointments for insured', async () => {
      const mockAppointments: Appointment[] = [
        new Appointment('01234', 100, 'PE', 12345, 'completed'),
        new Appointment('01234', 101, 'PE', 12346, 'pending')
      ];

      mockRepository.searchAppointmentsByInsuredId.mockResolvedValue(mockAppointments);

      const result = await service.searchAppointmentsByInsuredId('01234');

      expect(mockRepository.searchAppointmentsByInsuredId).toHaveBeenCalledWith('01234');
      expect(result).toEqual(mockAppointments);
    });
  });

  describe('notifyAppointmentCreation', () => {
    it('should notify appointment creation successfully', async () => {
      const appointment = new Appointment('01234', 100, 'PE');
      mockRepository.notifyAppointmentCreation.mockResolvedValue({ success: true });

      const result = await service.notifyAppointmentCreation(appointment);

      expect(mockRepository.notifyAppointmentCreation).toHaveBeenCalledWith(appointment);
      expect(result).toEqual({ success: true });
    });
  });

  describe('saveAppointment', () => {
    it('should save appointment successfully', async () => {
      const appointment = new Appointment('01234', 100, 'PE');
      mockRepository.saveAppointment.mockResolvedValue({ success: true });

      const result = await service.saveAppointment(appointment);

      expect(mockRepository.saveAppointment).toHaveBeenCalledWith(appointment);
      expect(result).toEqual({ success: true });
    });
  });

  describe('notifyAppointmentStatusUpdate', () => {
    it('should notify status update successfully', async () => {
      const appointmentId = 12345;
      const status = 'completed' as const;
      const insuredId = '01234';

      mockRepository.notifyAppointmentStatusUpdate.mockResolvedValue({ success: true });

      const result = await service.notifyAppointmentStatusUpdate(appointmentId, status, insuredId);

      expect(mockRepository.notifyAppointmentStatusUpdate).toHaveBeenCalledWith(appointmentId, status, insuredId);
      expect(result).toEqual({ success: true });
    });
  });

  describe('changeAppointmentStatus', () => {
    it('should change appointment status successfully', async () => {
      const appointmentId = 12345;
      const status = 'completed' as const;
      const insuredId = '01234';

      mockRepository.changeAppointmentStatus.mockResolvedValue({ success: true });

      const result = await service.changeAppointmentStatus(appointmentId, status, insuredId);

      expect(mockRepository.changeAppointmentStatus).toHaveBeenCalledWith(appointmentId, status, insuredId);
      expect(result).toEqual({ success: true });
    });
  });
});


