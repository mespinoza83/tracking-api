import { z } from "zod";

export const clientParamSchema = z.object({
    id: z.coerce.number().int().positive()
});

export const clientTypeSchema = z.enum(["PERSON", "COMPANY"]);

export const createClientSchema = z.object({
    code: z.string().trim().min(2).optional(),
    type: clientTypeSchema.default("PERSON"),
    firstName: z.string().trim().min(2).optional(),
    lastName: z.string().trim().min(2).optional(),
    companyName: z.string().trim().min(2).optional(),
    documentType: z.string().trim().min(2).optional(),
    documentNumber: z.string().trim().min(2).optional(),
    email: z.string().trim().email().optional(),
    phone: z.string().trim().min(6).optional(),
    secondaryPhone: z.string().trim().min(6).optional(),
    country: z.string().trim().min(2).optional(),
    city: z.string().trim().min(2).optional(),
    address: z.string().trim().min(3).optional(),
    notes: z.string().trim().optional(),
    userId: z.number().int().positive().optional()
}).strict();

export const updateClientSchema = createClientSchema.partial().extend({
    isActive: z.boolean().optional()
}).strict();

export const clientsPaginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().trim().optional(),
    isActive: z.coerce.boolean().optional()
});

export type CreateClientDTO = z.infer<typeof createClientSchema>;
export type UpdateClientDTO = z.infer<typeof updateClientSchema>;
