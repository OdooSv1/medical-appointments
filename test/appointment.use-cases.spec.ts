import { AppointmentUseCases } from '../src/application/use-cases/appointment.use-cases';
import { AppointmentService } from '../src/domain/services/appointment.service';
import { Appointment, Schedule } from '../src/domain/entities/appointments.entity';

jest.mock('../src/domain/services/appointment.service');

describe('AppointmentUseCases', () => {
  let useCases: AppointmentUseCases;
  let mockService: jest.Mocked<AppointmentService>;

  beforeEach(() => {
    mockService = {
      searchScheduleById: jest.fn(),
      registerAppointment: jest.fn(),
      searchAppointmentsByInsuredId: jest.fn(),
      notifyAppointmentCreation: jest.fn(),
      saveAppointment: jest.fn(),
      notifyAppointmentStatusUpdate: jest.fn(),
      changeAppointmentStatus: jest.fn(),
    } as unknown as jest.Mocked<AppointmentService>;

    useCases = new AppointmentUseCases(mockService);
  });

  describe('registerAppointment', () => {
    it('should register appointment successfully when schedule exists', async () => {
      const payload = { insuredId: '01234', scheduleId: 100, countryISO: 'PE' as const };
      const mockSchedule: Schedule[] = [{
        scheduleId: 100,
        centerId: 4,
        specialtyId: 3,
        medicId: 4,
        date: '2024-01-30T12:30:00Z'
      }];

      mockService.searchScheduleById.mockResolvedValue(mockSchedule);
      mockService.registerAppointment.mockResolvedValue({ success: true });
      mockService.notifyAppointmentCreation.mockResolvedValue({ success: true });

      const result = await useCases.registerAppointment(payload);

      expect(mockService.searchScheduleById).toHaveBeenCalledWith(100);
      expect(mockService.registerAppointment).toHaveBeenCalled();
      expect(mockService.notifyAppointmentCreation).toHaveBeenCalled();
      expect(result.message).toContain('registrada exitosamente');
    });

    it('should return error message when schedule does not exist', async () => {
      const payload = { insuredId: '01234', scheduleId: 999, countryISO: 'PE' as const };

      mockService.searchScheduleById.mockResolvedValue([]);

      const result = await useCases.registerAppointment(payload);

      expect(result.message).toContain('El cronograma 999 no existe');
    });

    it('should throw error when registration fails', async () => {
      const payload = { insuredId: '01234', scheduleId: 100, countryISO: 'PE' as const };
      const mockSchedule: Schedule[] = [{
        scheduleId: 100,
        centerId: 4,
        specialtyId: 3,
        medicId: 4,
        date: '2024-01-30T12:30:00Z'
      }];

      mockService.searchScheduleById.mockResolvedValue(mockSchedule);
      mockService.registerAppointment.mockResolvedValue({ success: false });

      await expect(useCases.registerAppointment(payload)).rejects.toThrow('Error registering appointment');
    });

    it('should throw error when notification fails', async () => {
      const payload = { insuredId: '01234', scheduleId: 100, countryISO: 'PE' as const };
      const mockSchedule: Schedule[] = [{
        scheduleId: 100,
        centerId: 4,
        specialtyId: 3,
        medicId: 4,
        date: '2024-01-30T12:30:00Z'
      }];

      mockService.searchScheduleById.mockResolvedValue(mockSchedule);
      mockService.registerAppointment.mockResolvedValue({ success: true });
      mockService.notifyAppointmentCreation.mockResolvedValue({ success: false });

      await expect(useCases.registerAppointment(payload)).rejects.toThrow('Error registering appointment');
    });
  });

  describe('searchAppointmentsByInsuredId', () => {
    it('should return appointments successfully', async () => {
      const payload = { insuredId: '01234' };
      const mockAppointments: Appointment[] = [
        new Appointment('01234', 100, 'PE', 12345, 'completed'),
        new Appointment('01234', 101, 'PE', 12346, 'pending')
      ];

      mockService.searchAppointmentsByInsuredId.mockResolvedValue(mockAppointments);

      const result = await useCases.searchAppointmentsByInsuredId(payload);

      expect(mockService.searchAppointmentsByInsuredId).toHaveBeenCalledWith('01234');
      expect(result.message).toContain('Se encontraron 2 cita(s) para el asegurado 01234');
      expect(result.data).toEqual(mockAppointments);
    });

    it('should return empty data when no appointments found', async () => {
      const payload = { insuredId: '99999' };

      mockService.searchAppointmentsByInsuredId.mockResolvedValue([]);

      const result = await useCases.searchAppointmentsByInsuredId(payload);

      expect(result.message).toContain('Se encontraron 0 cita(s) para el asegurado 99999');
      expect(result.data).toEqual([]);
    });

    it('should throw error when search fails', async () => {
      const payload = { insuredId: '01234' };

      mockService.searchAppointmentsByInsuredId.mockRejectedValue(new Error('Database error'));

      await expect(useCases.searchAppointmentsByInsuredId(payload)).rejects.toThrow('Error searching appointments by insured ID');
    });
  });

  describe('saveAppointment', () => {
    it('should save appointment successfully', async () => {
      const payload = new Appointment('01234', 100, 'PE', 12345, 'pending');

      mockService.saveAppointment.mockResolvedValue({ success: true });
      mockService.notifyAppointmentStatusUpdate.mockResolvedValue({ success: true });

      await useCases.saveAppointment(payload);

      expect(mockService.saveAppointment).toHaveBeenCalledWith(payload);
      expect(mockService.notifyAppointmentStatusUpdate).toHaveBeenCalledWith(12345, 'completed', '01234');
    });

    it('should throw error when save fails', async () => {
      const payload = new Appointment('01234', 100, 'PE', 12345, 'pending');

      mockService.saveAppointment.mockResolvedValue({ success: false });

      await expect(useCases.saveAppointment(payload)).rejects.toThrow('Error saving appointments');
    });

    it('should throw error when notification fails', async () => {
      const payload = new Appointment('01234', 100, 'PE', 12345, 'pending');

      mockService.saveAppointment.mockResolvedValue({ success: true });
      mockService.notifyAppointmentStatusUpdate.mockResolvedValue({ success: false });

      await expect(useCases.saveAppointment(payload)).rejects.toThrow('Error saving appointments');
    });
  });

  describe('changeAppointmentStatus', () => {
    it('should change appointment status successfully', async () => {
      const payload = { appointmentId: 12345, status: 'completed' as const, insuredId: '01234' };

      mockService.changeAppointmentStatus.mockResolvedValue({ success: true });

      await useCases.changeAppointmentStatus(payload);

      expect(mockService.changeAppointmentStatus).toHaveBeenCalledWith(12345, 'completed', '01234');
    });

    it('should throw error when status change fails', async () => {
      const payload = { appointmentId: 12345, status: 'completed' as const, insuredId: '01234' };

      mockService.changeAppointmentStatus.mockResolvedValue({ success: false });

      await expect(useCases.changeAppointmentStatus(payload)).rejects.toThrow('Error changing appointment status');
    });
  });
});
