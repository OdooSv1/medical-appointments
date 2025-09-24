import { RegisterAppointmentSchema, SearchAppointmentsByInsuredIdSchema } from '../src/infraestructure/validations/appointment.validation';

describe('Appointment Validation', () => {
  it('should validate a valid register appointment payload', () => {
    const payload = {
      insuredId: '01234',
      scheduleId: 100,
      countryISO: 'PE',
    };

    expect(() => RegisterAppointmentSchema.parse(payload)).not.toThrow();
  });

  it('should throw an error for invalid register appointment payload', () => {
    const payload = {
      insuredId: '123',
      scheduleId: -1,
      countryISO: 'US',
    };

    expect(() => RegisterAppointmentSchema.parse(payload)).toThrow();
  });

  it('should validate a valid search appointments by insuredId payload', () => {
    const payload = { insuredId: '01234' };

    expect(() => SearchAppointmentsByInsuredIdSchema.parse(payload)).not.toThrow();
  });

  it('should throw an error for invalid search appointments by insuredId payload', () => {
    const payload = { insuredId: '123' };

    expect(() => SearchAppointmentsByInsuredIdSchema.parse(payload)).toThrow();
  });
});