import { AppointmentController } from '../src/infraestructure/controllers/appointment.controller';
import { AppointmentUseCases } from '../src/application/use-cases/appointment.use-cases';
import { AppointmentService } from '../src/domain/services/appointment.service';
import { Appointment } from '../src/domain/entities/appointments.entity';

jest.mock('../src/application/use-cases/appointment.use-cases');
jest.mock('../src/domain/services/appointment.service');

describe('AppointmentController', () => {
  let controller: AppointmentController;
  let useCases: jest.Mocked<AppointmentUseCases>;
  let service: jest.Mocked<AppointmentService>;

  beforeEach(() => {
    const mockRepository = {} as any;
    service = new AppointmentService(mockRepository) as jest.Mocked<AppointmentService>;
    useCases = new AppointmentUseCases(service) as jest.Mocked<AppointmentUseCases>;
    controller = new AppointmentController(useCases);
  });

  it('should register an appointment successfully', async () => {
    const payload = { insuredId: '01234', scheduleId: 100, countryISO: 'PE' as const };
    useCases.registerAppointment.mockResolvedValue({ message: 'Success' });

    const result = await controller.registerAppointment(payload);

    expect(useCases.registerAppointment).toHaveBeenCalledWith(payload);
    expect(result).toEqual({ message: 'Success' });
  });

  it('should throw an error for invalid register appointment payload', async () => {
    const payload = { insuredId: '123', scheduleId: -1, countryISO: 'US' as any };

    await expect(controller.registerAppointment(payload)).rejects.toThrow();
  });

  it('should search appointments by insuredId successfully', async () => {
    const payload = { insuredId: '01234' };
    const appointments = [
      new Appointment('01234', 100, 'PE', 12345, 'completed'),
      new Appointment('01234', 101, 'PE', 12346, 'pending')
    ];
    useCases.searchAppointmentsByInsuredId.mockResolvedValue({ message: 'Success', data: appointments });

    const result = await controller.searchAppointmentsByInsuredId(payload);

    expect(useCases.searchAppointmentsByInsuredId).toHaveBeenCalledWith(payload);
    expect(result).toEqual({ message: 'Success', data: appointments });
  });
});