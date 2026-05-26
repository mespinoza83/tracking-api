import { z } from "zod";

export const catalogParamSchema = z.object({
    id: z.coerce.number().int().positive()
});

export const catalogPaginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().trim().optional(),
    isActive: z.coerce.boolean().optional()
});

export const createCatalogItemSchema = z.object({
    name: z.string().trim().min(2)
}).strict();

export const updateCatalogItemSchema = z.object({
    name: z.string().trim().min(2).optional(),
    isActive: z.boolean().optional()
}).strict();

export type CatalogQueryDTO = z.infer<typeof catalogPaginationSchema>;
export type CreateCatalogItemDTO = z.infer<typeof createCatalogItemSchema>;
export type UpdateCatalogItemDTO = z.infer<typeof updateCatalogItemSchema>;
