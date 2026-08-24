import { z } from "zod";

const optionalDateSchema = z.coerce.date().optional();
const optionalMoneySchema = z.coerce.number().positive().optional();

export const packageParamSchema = z.object({
    id: z.coerce.number().int().positive()
});

export const createPackageSchema = z.object({
    code: z.string().trim().min(2).optional(),
    barcode: z.string().trim().min(2).optional(),
    trackingNumber: z.string().trim().min(2).optional(),
    description: z.string().trim().min(3),
    quantity: z.coerce.number().int().positive().default(1),
    weight: z.coerce.number().positive(),
    declaredValue: optionalMoneySchema,
    currentLocation: z.string().trim().min(2).optional(),
    receivedAt: optionalDateSchema,
    estimatedDeliveryAt: optionalDateSchema,
    deliveredAt: optionalDateSchema,
    notes: z.string().trim().optional(),
    clientId: z.coerce.number().int().positive(),
    productStatusId: z.coerce.number().int().positive(),
    productTypeId: z.coerce.number().int().positive(),
    shippingMethodId: z.coerce.number().int().positive(),
    isPaid: z.boolean().optional()
}).strict();

export const updatePackageSchema = createPackageSchema.partial().extend({
    isActive: z.boolean().optional()
}).strict();

export const payPackageSchema = z.object({
    paidAt: z.coerce.date().optional()
}).strict();

export const packagesPaginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().trim().optional(),
    clientId: z.coerce.number().int().positive().optional(),
    productStatusId: z.coerce.number().int().positive().optional(),
    productTypeId: z.coerce.number().int().positive().optional(),
    shippingMethodId: z.coerce.number().int().positive().optional(),
    isPaid: z.coerce.boolean().optional(),
    isActive: z.coerce.boolean().optional()
});

export type CreatePackageDTO = z.infer<typeof createPackageSchema>;
export type UpdatePackageDTO = z.infer<typeof updatePackageSchema>;
export type PackagesQueryDTO = z.infer<typeof packagesPaginationSchema>;
export type PayPackageDTO = z.infer<typeof payPackageSchema>;
