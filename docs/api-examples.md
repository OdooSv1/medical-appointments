# Ejemplos de Uso de la API

Este documento contiene ejemplos prácticos de cómo usar la API de Medical Appointments.

## 📋 Tabla de Contenidos

- [Registro de Citas](#registro-de-citas)
- [Consultar Citas](#consultar-citas)
- [Casos de Error](#casos-de-error)
- [Curl Examples](#curl-examples)
- [JavaScript Examples](#javascript-examples)

## 🏥 Registro de Citas

### Ejemplo 1: Cita para Perú

```bash
curl -X POST https://your-api-gateway-url/dev/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "01234",
    "scheduleId": 100,
    "countryISO": "PE"
  }'
```

**Respuesta exitosa:**
```json
{
  "message": "Cita número 12345 registrada exitosamente"
}
```

### Ejemplo 2: Cita para Chile

```bash
curl -X POST https://your-api-gateway-url/dev/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "56789",
    "scheduleId": 200,
    "countryISO": "CL"
  }'
```

**Respuesta exitosa:**
```json
{
  "message": "Cita número 12346 registrada exitosamente"
}
```

## 🔍 Consultar Citas

### Ejemplo 1: Buscar citas por asegurado

```bash
curl -X GET "https://your-api-gateway-url/dev/appointments?insuredId=01234"
```

**Respuesta exitosa:**
```json
{
  "message": "Se encontraron 2 cita(s) para el asegurado 01234",
  "data": [
    {
      "appointmentId": 12345,
      "insuredId": "01234",
      "scheduleId": 100,
      "countryISO": "PE",
      "status": "completed"
    },
    {
      "appointmentId": 12346,
      "insuredId": "01234",
      "scheduleId": 101,
      "countryISO": "PE",
      "status": "pending"
    }
  ]
}
```

### Ejemplo 2: Asegurado sin citas

```bash
curl -X GET "https://your-api-gateway-url/dev/appointments?insuredId=99999"
```

**Respuesta:**
```json
{
  "message": "Se encontraron 0 cita(s) para el asegurado 99999",
  "data": []
}
```

## ❌ Casos de Error

### Error 1: insuredId inválido

```bash
curl -X POST https://your-api-gateway-url/dev/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "123",
    "scheduleId": 100,
    "countryISO": "PE"
  }'
```

**Respuesta de error:**
```json
{
  "messages": [
    "insuredId debe tener al menos 5 caracteres"
  ]
}
```

### Error 2: countryISO inválido

```bash
curl -X POST https://your-api-gateway-url/dev/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "01234",
    "scheduleId": 100,
    "countryISO": "US"
  }'
```

**Respuesta de error:**
```json
{
  "messages": [
    "countryISO debe ser 'PE' o 'CL'"
  ]
}
```

### Error 3: scheduleId inválido

```bash
curl -X POST https://your-api-gateway-url/dev/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "01234",
    "scheduleId": -1,
    "countryISO": "PE"
  }'
```

**Respuesta de error:**
```json
{
  "messages": [
    "scheduleId debe ser un número positivo"
  ]
}
```

### Error 4: Parámetros faltantes

```bash
curl -X POST https://your-api-gateway-url/dev/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "01234",
    "scheduleId": 100
  }'
```

**Respuesta de error:**
```json
{
  "messages": [
    "countryISO es requerido"
  ]
}
```

## 🔧 Curl Examples

### Script para probar el registro

```bash
#!/bin/bash

API_URL="https://your-api-gateway-url/dev/appointments"

echo "=== Probando registro de cita para Perú ==="
curl -X POST $API_URL \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "01234",
    "scheduleId": 100,
    "countryISO": "PE"
  }' \
  -w "\nHTTP Status: %{http_code}\n\n"

echo "=== Probando registro de cita para Chile ==="
curl -X POST $API_URL \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "56789",
    "scheduleId": 200,
    "countryISO": "CL"
  }' \
  -w "\nHTTP Status: %{http_code}\n\n"

echo "=== Consultando citas del asegurado 01234 ==="
curl -X GET "$API_URL?insuredId=01234" \
  -w "\nHTTP Status: %{http_code}\n\n"
```

## 💻 JavaScript Examples

### Usando fetch API

```javascript
const API_BASE_URL = 'https://your-api-gateway-url/dev';

// Función para registrar una cita
async function registerAppointment(appointmentData) {
  try {
    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(appointmentData)
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${JSON.stringify(result)}`);
    }

    return result;
  } catch (error) {
    console.error('Error registrando cita:', error);
    throw error;
  }
}

// Función para consultar citas
async function getAppointmentsByInsuredId(insuredId) {
  try {
    const response = await fetch(`${API_BASE_URL}/appointments?insuredId=${insuredId}`);
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${JSON.stringify(result)}`);
    }

    return result;
  } catch (error) {
    console.error('Error consultando citas:', error);
    throw error;
  }
}

// Ejemplos de uso
async function examples() {
  try {
    // Registrar cita para Perú
    const appointmentPE = await registerAppointment({
      insuredId: "01234",
      scheduleId: 100,
      countryISO: "PE"
    });
    console.log('Cita PE registrada:', appointmentPE);

    // Registrar cita para Chile
    const appointmentCL = await registerAppointment({
      insuredId: "56789",
      scheduleId: 200,
      countryISO: "CL"
    });
    console.log('Cita CL registrada:', appointmentCL);

    // Consultar citas
    const appointments = await getAppointmentsByInsuredId("01234");
    console.log('Citas encontradas:', appointments);

  } catch (error) {
    console.error('Error en ejemplos:', error);
  }
}

// Ejecutar ejemplos
examples();
```

### Usando Axios

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://your-api-gateway-url/dev',
  headers: {
    'Content-Type': 'application/json',
  }
});

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Función para registrar cita
export const registerAppointment = async (appointmentData) => {
  const response = await api.post('/appointments', appointmentData);
  return response.data;
};

// Función para consultar citas
export const getAppointmentsByInsuredId = async (insuredId) => {
  const response = await api.get(`/appointments?insuredId=${insuredId}`);
  return response.data;
};

// Ejemplo de uso en React
import React, { useState } from 'react';
import { registerAppointment, getAppointmentsByInsuredId } from './api';

function AppointmentForm() {
  const [formData, setFormData] = useState({
    insuredId: '',
    scheduleId: '',
    countryISO: 'PE'
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const appointmentData = {
        ...formData,
        scheduleId: parseInt(formData.scheduleId)
      };
      
      const response = await registerAppointment(appointmentData);
      setResult(response);
    } catch (error) {
      setResult({ error: error.response?.data || error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="ID Asegurado (5 dígitos)"
        value={formData.insuredId}
        onChange={(e) => setFormData({...formData, insuredId: e.target.value})}
        maxLength={5}
        required
      />
      <input
        type="number"
        placeholder="ID Horario"
        value={formData.scheduleId}
        onChange={(e) => setFormData({...formData, scheduleId: e.target.value})}
        required
      />
      <select
        value={formData.countryISO}
        onChange={(e) => setFormData({...formData, countryISO: e.target.value})}
      >
        <option value="PE">Perú</option>
        <option value="CL">Chile</option>
      </select>
      <button type="submit" disabled={loading}>
        {loading ? 'Registrando...' : 'Registrar Cita'}
      </button>
      {result && (
        <div>
          {result.error ? (
            <p style={{color: 'red'}}>Error: {JSON.stringify(result.error)}</p>
          ) : (
            <p style={{color: 'green'}}>{result.message}</p>
          )}
        </div>
      )}
    </form>
  );
}
```

## 🧪 Casos de Prueba

### Test Suite Básico

```javascript
// Ejemplo de tests con Jest
describe('Medical Appointments API', () => {
  const API_BASE_URL = 'https://your-api-gateway-url/dev';

  test('debe registrar cita exitosamente para Perú', async () => {
    const appointmentData = {
      insuredId: "01234",
      scheduleId: 100,
      countryISO: "PE"
    };

    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointmentData)
    });

    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.message).toContain('registrada exitosamente');
  });

  test('debe validar insuredId de 5 dígitos', async () => {
    const appointmentData = {
      insuredId: "123", // Muy corto
      scheduleId: 100,
      countryISO: "PE"
    };

    const response = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointmentData)
    });

    expect(response.status).toBe(400);
    const result = await response.json();
    expect(result.messages).toContain('insuredId debe tener al menos 5 caracteres');
  });

  test('debe consultar citas por insuredId', async () => {
    const response = await fetch(`${API_BASE_URL}/appointments?insuredId=01234`);
    
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result).toHaveProperty('message');
    expect(result).toHaveProperty('data');
    expect(Array.isArray(result.data)).toBe(true);
  });
});
```

## 📊 Monitoreo y Debugging

### Logs importantes a monitorear

```bash
# Ver logs de la función principal
aws logs tail /aws/lambda/medical-appointments-dev-appointment --follow

# Ver logs de procesamiento PE
aws logs tail /aws/lambda/medical-appointments-dev-appointment_pe --follow

# Ver logs de procesamiento CL
aws logs tail /aws/lambda/medical-appointments-dev-appointment_cl --follow
```

### Métricas CloudWatch importantes

- `Invocations`: Número de invocaciones de Lambda
- `Duration`: Tiempo de ejecución
- `Errors`: Número de errores
- `Throttles`: Número de throttles
- `DeadLetterErrors`: Errores en DLQ

## 🔒 Consideraciones de Seguridad

### Headers recomendados para producción

```javascript
const headers = {
  'Content-Type': 'application/json',
  'X-API-Key': 'your-api-key', // Si implementas autenticación
  'User-Agent': 'MedicalApp/1.0',
  'Accept': 'application/json'
};
```

### Rate Limiting

La API está configurada con rate limiting en API Gateway:
- 10,000 requests por segundo por defecto
- Burst limit de 5,000 requests

### Validación de entrada

Todas las entradas son validadas usando Zod schemas:
- Tipos de datos correctos
- Longitud de campos
- Valores permitidos en enums
- Formato de datos (regex patterns)
