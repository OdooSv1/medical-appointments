# Medical Appointments API

Aplicación backend para agendamiento de citas médicas para asegurados, desarrollada con AWS Serverless, TypeScript y arquitectura limpia.

## 📋 Descripción del Negocio

Un asegurado desea agendar una cita médica, ingresa a la aplicación y escoge el centro médico, la especialidad, el médico y la fecha y hora de un listado que muestra la aplicación web. Luego presiona un botón "Agendar" y los datos son enviados a una aplicación backend que le devuelve un mensaje diciéndole que el agendamiento está en proceso.

Esta aplicación funciona tanto para Perú como Chile, con procesamiento de agendamiento distinto por país.

## 🏗️ Arquitectura

### Flujo de Procesamiento

```mermaid
graph TD
    A[Cliente POST /appointments] --> B[Lambda appointment]
    B --> C[DynamoDB - Estado: pending]
    B --> D[SNS Topic con filtro por país]
    D --> E{SNS Filter}
    E -->|PE| F[SQS_PE]
    E -->|CL| G[SQS_CL]
    F --> H[Lambda appointment_pe]
    G --> I[Lambda appointment_cl]
    H --> J[MySQL RDS - PE]
    I --> K[MySQL RDS - CL]
    H --> L[EventBridge]
    I --> L
    L --> M[SQS Status]
    M --> B
    B --> N[DynamoDB - Estado: completed]
```

### Tecnologías Utilizadas

- **Framework**: Serverless Framework
- **Runtime**: Node.js 20.x
- **Lenguaje**: TypeScript
- **Arquitectura**: Clean Architecture + SOLID Principles
- **AWS Services**: Lambda, API Gateway, DynamoDB, SNS, SQS, EventBridge, RDS
- **Validación**: Zod
- **Testing**: Jest
- **DI Container**: NestJS

## 🚀 Instalación y Despliegue

### Prerrequisitos

- Node.js 20.x o superior
- AWS CLI configurado
- Serverless Framework CLI
- Cuenta de AWS con permisos necesarios

### Instalación

```bash
# Clonar el repositorio
git clone <https://github.com/JeremiNzo/medical-appointments>
cd medical-appointments

# Instalar dependencias
npm install

# Instalar Serverless CLI globalmente
npm install -g serverless
```

### Configuración

1. **Configurar AWS CLI**:
```bash
aws configure
```

2. **Configurar variables de entorno** (opcional):
```bash
# Para desarrollo local
export MYSQL_HOST=your-rds-endpoint
export MYSQL_USER=your-db-user
export MYSQL_PASSWORD=your-db-password
export MYSQL_DATABASE=your-db-name
```

### Despliegue

```bash
# Desplegar a desarrollo
npm run deploy

# O usando serverless directamente
serverless deploy --stage dev --region us-east-2
```

### Desarrollo Local

```bash
# Ejecutar en modo desarrollo
npm run dev

# Ejecutar pruebas
npm test

# Invocar función localmente
npm run invoke
```

## 📚 API Endpoints

### Base URL
```
https://ia45m6ur4i.execute-api.us-east-2.amazonaws.com/appointments
```

### 1. Registrar Cita Médica

**POST** `/appointments`

Registra una nueva cita médica para un asegurado.

#### Request Body
```json
{
  "insuredId": "01234",
  "scheduleId": 100,
  "countryISO": "PE"
}
```

#### Parámetros
- `insuredId` (string, required): Código del asegurado de 5 dígitos
- `scheduleId` (number, required): ID del espacio para agendar
- `countryISO` (string, required): Código de país ("PE" o "CL")

#### Response Success (200)
```json
{
  "message": "Cita número 12345 registrada exitosamente"
}
```

#### Response Error (400)
```json
{
  "messages": [
    "insuredId debe tener al menos 5 caracteres",
    "countryISO debe ser 'PE' o 'CL'"
  ]
}
```

### 2. Consultar Citas por Asegurado

**GET** `/appointments?insuredId={insuredId}`

Obtiene todas las citas de un asegurado específico.

#### Query Parameters
- `insuredId` (string, required): Código del asegurado de 5 dígitos

#### Response Success (200)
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

## 🗄️ Modelo de Datos

### DynamoDB - appointments_table
```json
{
  "appointmentId": 12345,
  "insuredId": "01234",
  "scheduleId": 100,
  "countryISO": "PE",
  "status": "pending|completed",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:35:00Z"
}
```

### DynamoDB - schedules_table
```json
{
  "scheduleId": 100,
  "centerId": 4,
  "specialtyId": 3,
  "medicId": 4,
  "date": "2024-01-30T12:30:00Z"
}
```

### MySQL RDS - appointments_pe_db / appointments_cl_db
```sql
CREATE TABLE appointments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  appointment_id BIGINT UNIQUE NOT NULL,
  insured_id VARCHAR(5) NOT NULL,
  schedule_id INT NOT NULL,
  country_iso VARCHAR(2) NOT NULL,
  status ENUM('pending', 'completed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

## 🔧 Configuración AWS

### Recursos Creados

- **API Gateway**: Endpoint REST para las operaciones
- **Lambda Functions**:
  - `appointment`: Función principal para registro y consulta
  - `appointment_pe`: Procesamiento específico para Perú
  - `appointment_cl`: Procesamiento específico para Chile
- **DynamoDB Tables**:
  - `appointments_table`: Almacena las citas
  - `schedules_table`: Almacena los horarios disponibles
- **SNS Topic**: `appointment_sns_topic.fifo` con filtros por país
- **SQS Queues**:
  - `appointment_sqs_pe.fifo`: Cola para Perú
  - `appointment_sqs_cl.fifo`: Cola para Chile
  - `appointment_sqs.fifo`: Cola para actualizaciones de estado
- **EventBridge**: Para notificaciones de cambio de estado

### Permisos IAM

El rol `appointments_lambda_role` requiere los siguientes permisos:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogStream",
        "logs:CreateLogGroup",
        "logs:TagResource",
        "logs:PutLogEvents"
      ],
      "Resource": "arn:aws:logs:*:*:*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:Scan",
        "dynamodb:Query",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem"
      ],
      "Resource": [
        "arn:aws:dynamodb:*:*:table/appointments_table",
        "arn:aws:dynamodb:*:*:table/schedules_table"
      ]
    },
    {
      "Effect": "Allow",
      "Action": [
        "sns:Publish"
      ],
      "Resource": "arn:aws:sns:*:*:appointment_sns_topic.fifo"
    },
    {
      "Effect": "Allow",
      "Action": [
        "sqs:ReceiveMessage",
        "sqs:DeleteMessage",
        "sqs:GetQueueAttributes",
        "sqs:SendMessage"
      ],
      "Resource": "arn:aws:sqs:*:*:appointment_sqs*.fifo"
    },
    {
      "Effect": "Allow",
      "Action": [
        "events:PutEvents"
      ],
      "Resource": "arn:aws:events:*:*:event-bus/default"
    }
  ]
}
```

## 🧪 Testing

### Ejecutar Pruebas

```bash
# Ejecutar todas las pruebas
npm test

# Ejecutar pruebas con cobertura
npm run test:coverage

# Ejecutar pruebas en modo watch
npm run test:watch
```

### Estructura de Pruebas

```
test/
├── appointment.controller.spec.ts
├── appointment.validation.spec.ts
└── handler.spec.ts
```

## 📖 Documentación API

La documentación completa de la API está disponible en formato OpenAPI/Swagger en el archivo `docs/api-documentation.yaml`.

Para visualizar la documentación:

1. Visita [Swagger Editor](https://editor.swagger.io/)
2. Copia el contenido del archivo `docs/api-documentation.yaml`
3. Pega el contenido en el editor

## 🔍 Monitoreo y Logs

### CloudWatch Logs
Los logs de las funciones Lambda están disponibles en CloudWatch:
- `/aws/lambda/medical-appointments-dev-appointment`
- `/aws/lambda/medical-appointments-dev-appointment_pe`
- `/aws/lambda/medical-appointments-dev-appointment_cl`

### Métricas Importantes
- Número de citas registradas
- Tiempo de procesamiento por país
- Errores en el flujo de procesamiento
- Latencia de las funciones Lambda

## 🚨 Manejo de Errores

### Códigos de Error HTTP
- `200`: Operación exitosa
- `400`: Error de validación en la petición
- `500`: Error interno del servidor

### Logs de Error
Todos los errores se registran en CloudWatch con el siguiente formato:
```json
{
  "level": "error",
  "message": "Error description",
  "appointmentId": 12345,
  "insuredId": "01234",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## 🔄 Flujo de Estados

1. **pending**: Cita registrada, en proceso de agendamiento
2. **completed**: Cita procesada exitosamente en la base de datos del país

## 🌍 Soporte Multi-País

### Perú (PE)
- Base de datos: `appointments_pe_db`
- Cola SQS: `appointment_sqs_pe.fifo`
- Lambda: `appointment_pe`

### Chile (CL)
- Base de datos: `appointments_cl_db`
- Cola SQS: `appointment_sqs_cl.fifo`
- Lambda: `appointment_cl`

## 📝 Changelog

### v1.0.0
- Implementación inicial del sistema de agendamiento
- Soporte para Perú y Chile
- Arquitectura serverless con AWS
- Documentación completa de API
