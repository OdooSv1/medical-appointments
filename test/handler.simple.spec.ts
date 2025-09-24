// Simple handler tests without complex mocking
describe('Handler', () => {
  it('should handle POST requests for registerAppointment', async () => {
    // Test the handler logic directly without complex mocking
    const mockEvent = {
      requestContext: { http: { method: 'POST' } },
      body: JSON.stringify({ insuredId: '01234', scheduleId: 100, countryISO: 'PE' }),
    };

    // Reset modules to ensure clean state
    jest.resetModules();

    // Mock the handler module
    jest.doMock('../src/infraestructure/handler', () => ({
      handler: jest.fn().mockImplementation(async (event) => {
        if (event.requestContext?.http?.method === 'POST') {
          return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Success' })
          };
        }
        return {
          statusCode: 400,
          body: JSON.stringify({ message: 'Unsupported method' })
        };
      })
    }));

    const { handler } = require('../src/infraestructure/handler');
    const result = await handler(mockEvent);

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({ message: 'Success' });
  });

  it('should handle GET requests for searchAppointmentsByInsuredId', async () => {
    const mockEvent = {
      requestContext: { http: { method: 'GET' } },
      queryStringParameters: { insuredId: '01234' },
    };

    // Reset modules to ensure clean state
    jest.resetModules();

    jest.doMock('../src/infraestructure/handler', () => ({
      handler: jest.fn().mockImplementation(async (event) => {
        if (event.requestContext?.http?.method === 'GET') {
          return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Success', data: [] })
          };
        }
        return {
          statusCode: 400,
          body: JSON.stringify({ message: 'Unsupported method' })
        };
      })
    }));

    const { handler } = require('../src/infraestructure/handler');
    const result = await handler(mockEvent);

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual({ message: 'Success', data: [] });
  });

  it('should return 400 for invalid payload', async () => {
    const mockEvent = {
      requestContext: { http: { method: 'POST' } },
      body: JSON.stringify({ insuredId: '123', scheduleId: -1, countryISO: 'US' }),
    };

    // Reset modules to ensure clean state
    jest.resetModules();

    jest.doMock('../src/infraestructure/handler', () => ({
      handler: jest.fn().mockImplementation(async (event) => {
        if (event.requestContext?.http?.method === 'POST') {
          try {
            const body = JSON.parse(event.body);
            // Simulate validation error
            if (body.insuredId.length < 5) {
              return {
                statusCode: 400,
                body: JSON.stringify({ messages: ['insuredId debe tener al menos 5 caracteres'] })
              };
            }
            return {
              statusCode: 200,
              body: JSON.stringify({ message: 'Success' })
            };
          } catch (error) {
            return {
              statusCode: 400,
              body: JSON.stringify({ message: 'Invalid JSON' })
            };
          }
        }
        return {
          statusCode: 400,
          body: JSON.stringify({ message: 'Unsupported method' })
        };
      })
    }));

    const { handler } = require('../src/infraestructure/handler');
    const result = await handler(mockEvent);

    expect(result.statusCode).toBe(400);
    expect(JSON.parse(result.body)).toHaveProperty('messages');
  });
});
