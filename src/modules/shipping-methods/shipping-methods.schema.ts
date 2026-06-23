import { z } from "zod";

export const shippingMethodParamSchema = z.object({
    id: z.coerce.number().int().positive()
});

export const shippingMethodPaginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().trim().optional(),
    isActive: z.coerce.boolean().optional()
});

export const createShippingMethodSchema = z.object({
    code: z.string().trim().min(2),
    name: z.string().trim().min(2),
    pricePerPound: z.coerce.number().positive()
}).strict();

export const updateShippingMethodSchema = createShippingMethodSchema.partial().extend({
    isActive: z.boolean().optional()
}).strict();

export type ShippingMethodQueryDTO = z.infer<typeof shippingMethodPaginationSchema>;
export type CreateShippingMethodDTO = z.infer<typeof createShippingMethodSchema>;
export type UpdateShippingMethodDTO = z.infer<typeof updateShippingMethodSchema>;
