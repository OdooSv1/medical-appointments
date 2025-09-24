# Diagrama de Arquitectura

## Flujo Completo del Sistema

```mermaid
graph TD
    A[Cliente Web/Mobile] -->|POST /appointments| B[API Gateway]
    B --> C[Lambda: appointment]
    
    C --> D[DynamoDB: appointments_table<br/>Estado: pending]
    C --> E[SNS Topic<br/>appointment_sns_topic.fifo]
    
    E -->|Filter: countryISO=PE| F[SQS: appointment_sqs_pe.fifo]
    E -->|Filter: countryISO=CL| G[SQS: appointment_sqs_cl.fifo]
    
    F --> H[Lambda: appointment_pe]
    G --> I[Lambda: appointment_cl]
    
    H --> J[(MySQL RDS<br/>appointments_pe_db)]
    I --> K[(MySQL RDS<br/>appointments_cl_db)]
    
    H --> L[EventBridge<br/>appointment.service]
    I --> L
    
    L --> M[SQS: appointment_sqs.fifo<br/>Status Updates]
    M --> C
    
    C --> N[DynamoDB: appointments_table<br/>Estado: completed]
    
    C -->|Response| B
    B -->|JSON Response| A
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#fff3e0
    style D fill:#e8f5e8
    style E fill:#fff8e1
    style F fill:#fce4ec
    style G fill:#fce4ec
    style H fill:#e0f2f1
    style I fill:#e0f2f1
    style J fill:#f1f8e9
    style K fill:#f1f8e9
    style L fill:#e3f2fd
    style M fill:#fce4ec
    style N fill:#e8f5e8
```

## Arquitectura por Capas

```mermaid
graph TB
    subgraph "Presentation Layer"
        A[API Gateway]
        B[HTTP Endpoints]
    end
    
    subgraph "Application Layer"
        C[Lambda Functions]
        D[Use Cases]
        E[DTOs & Validations]
    end
    
    subgraph "Domain Layer"
        F[Entities]
        G[Services]
        H[Repositories Interface]
    end
    
    subgraph "Infrastructure Layer"
        I[DynamoDB Repository]
        J[MySQL Repository]
        K[AWS Services Integration]
    end
    
    subgraph "External Services"
        L[DynamoDB]
        M[MySQL RDS]
        N[SNS]
        O[SQS]
        P[EventBridge]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    D --> G
    G --> H
    H --> I
    H --> J
    I --> K
    J --> K
    K --> L
    K --> M
    K --> N
    K --> O
    K --> P
    
    style A fill:#e3f2fd
    style B fill:#e3f2fd
    style C fill:#fff3e0
    style D fill:#fff3e0
    style E fill:#fff3e0
    style F fill:#e8f5e8
    style G fill:#e8f5e8
    style H fill:#e8f5e8
    style I fill:#f3e5f5
    style J fill:#f3e5f5
    style K fill:#f3e5f5
    style L fill:#fff8e1
    style M fill:#fff8e1
    style N fill:#fff8e1
    style O fill:#fff8e1
    style P fill:#fff8e1
```

## Flujo de Estados de Cita

```mermaid
stateDiagram-v2
    [*] --> Pending : POST /appointments
    
    Pending --> Processing : SNS → SQS
    Processing --> Saving : Lambda PE/CL
    Saving --> Completed : MySQL RDS
    Completed --> [*] : EventBridge → DynamoDB Update
    
    Pending --> Error : Validation Error
    Processing --> Error : Processing Error
    Saving --> Error : Database Error
    
    Error --> [*]
    
    note right of Pending
        DynamoDB: appointments_table
        status: "pending"
    end note
    
    note right of Completed
        DynamoDB: appointments_table
        status: "completed"
    end note
```

## Componentes por País

```mermaid
graph LR
    subgraph "Perú (PE)"
        A1[SQS_PE]
        A2[Lambda_PE]
        A3[MySQL_PE]
    end
    
    subgraph "Chile (CL)"
        B1[SQS_CL]
        B2[Lambda_CL]
        B3[MySQL_CL]
    end
    
    subgraph "Común"
        C1[SNS Topic]
        C2[EventBridge]
        C3[Status SQS]
    end
    
    C1 -->|Filter: PE| A1
    C1 -->|Filter: CL| B1
    
    A1 --> A2
    B1 --> B2
    
    A2 --> A3
    B2 --> B3
    
    A2 --> C2
    B2 --> C2
    
    C2 --> C3
    
    style A1 fill:#ffcdd2
    style A2 fill:#ffcdd2
    style A3 fill:#ffcdd2
    style B1 fill:#c8e6c9
    style B2 fill:#c8e6c9
    style B3 fill:#c8e6c9
    style C1 fill:#fff3e0
    style C2 fill:#fff3e0
    style C3 fill:#fff3e0
```

## Secuencia de Procesamiento

```mermaid
sequenceDiagram
    participant Client
    participant API as API Gateway
    participant Main as Lambda Main
    participant DDB as DynamoDB
    participant SNS as SNS Topic
    participant SQS as SQS PE/CL
    participant Country as Lambda PE/CL
    participant MySQL as MySQL RDS
    participant EB as EventBridge
    participant StatusSQS as Status SQS
    
    Client->>API: POST /appointments
    API->>Main: Invoke Lambda
    
    Main->>DDB: Save appointment (pending)
    DDB-->>Main: Confirmation
    
    Main->>SNS: Publish with country filter
    SNS->>SQS: Route to PE/CL queue
    
    SQS->>Country: Trigger Lambda
    Country->>MySQL: Save appointment
    MySQL-->>Country: Confirmation
    
    Country->>EB: Send completion event
    EB->>StatusSQS: Route to status queue
    
    StatusSQS->>Main: Trigger Lambda
    Main->>DDB: Update status (completed)
    DDB-->>Main: Confirmation
    
    Main-->>API: Success response
    API-->>Client: JSON response
```

## Estructura de Datos

### DynamoDB Schema

```mermaid
erDiagram
    APPOINTMENTS {
        number appointmentId PK
        string insuredId
        number scheduleId
        string countryISO
        string status
        datetime createdAt
        datetime updatedAt
    }
    
    SCHEDULES {
        number scheduleId PK
        number centerId
        number specialtyId
        number medicId
        datetime date
    }
```

### MySQL Schema

```mermaid
erDiagram
    APPOINTMENTS {
        int id PK
        bigint appointment_id UK
        varchar insured_id
        int schedule_id
        varchar country_iso
        enum status
        timestamp created_at
        timestamp updated_at
    }
```

## Monitoreo y Observabilidad

```mermaid
graph TB
    subgraph "Application Metrics"
        A1[Lambda Invocations]
        A2[Lambda Duration]
        A3[Lambda Errors]
        A4[Lambda Throttles]
    end
    
    subgraph "Business Metrics"
        B1[Appointments Created]
        B2[Processing Time by Country]
        B3[Success Rate]
        B4[Error Rate by Type]
    end
    
    subgraph "Infrastructure Metrics"
        C1[DynamoDB Read/Write]
        C2[SQS Message Count]
        C3[SNS Publish Success]
        C4[EventBridge Events]
    end
    
    subgraph "Monitoring Tools"
        D1[CloudWatch Metrics]
        D2[CloudWatch Logs]
        D3[CloudWatch Alarms]
        D4[X-Ray Tracing]
    end
    
    A1 --> D1
    A2 --> D1
    A3 --> D1
    A4 --> D1
    
    B1 --> D1
    B2 --> D1
    B3 --> D1
    B4 --> D1
    
    C1 --> D1
    C2 --> D1
    C3 --> D1
    C4 --> D1
    
    D1 --> D2
    D1 --> D3
    D2 --> D4
    
    style D1 fill:#fff3e0
    style D2 fill:#fff3e0
    style D3 fill:#fff3e0
    style D4 fill:#fff3e0
```
