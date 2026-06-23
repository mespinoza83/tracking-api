import { z } from "zod";

export const updateSettingsSchema = z.object({
    companyName: z.string().trim().min(2).optional(),
    taxRate: z.coerce.number().min(0).max(100).optional(),
    currency: z.string().trim().min(3).max(3).optional(),
    email: z.string().trim().email().optional().or(z.literal("")),
    phone: z.string().trim().min(6).optional().or(z.literal("")),
    address: z.string().trim().min(3).optional().or(z.literal(""))
}).strict();

export type UpdateSettingsDTO = z.infer<typeof updateSettingsSchema>;
