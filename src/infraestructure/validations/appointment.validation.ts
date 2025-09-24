import { z } from "zod";

export const RegisterAppointmentSchema = z.object({
  countryISO: z.enum(['PE', 'CL'], "countryISO debe ser 'PE' o 'CL'"),
  insuredId: z.string()
    .min(5, "insuredId debe tener al menos 5 caracteres")
    .max(5, "insuredId debe tener como máximo 5 caracteres"),
  scheduleId: z.number()
    .int("scheduleId debe ser un número entero")
    .positive("scheduleId debe ser un número positivo")
}).strict();

export const SearchAppointmentsByInsuredIdSchema = z.object({
    insuredId: z.string()
      .min(5, "insuredId debe tener al menos 5 caracteres")
      .max(5, "insuredId debe tener como máximo 5 caracteres"),
}).strict();