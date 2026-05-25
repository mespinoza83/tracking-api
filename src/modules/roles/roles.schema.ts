import { z } from "zod";

export const roleParamSchema = z.object({
    id: z.coerce.number().int().positive()
});

export const createRoleSchema = z.object({
    name: z.string().trim().min(2),
    permissionIds: z.array(z.number().int().positive()).default([])
}).strict();

export const updateRoleSchema = z.object({
    name: z.string().trim().min(2).optional(),
    permissionIds: z.array(z.number().int().positive()).optional()
}).strict();

export const updateRolePermissionsSchema = z.object({
    permissionIds: z.array(z.number().int().positive())
}).strict();

export type CreateRoleDTO = z.infer<typeof createRoleSchema>;
export type UpdateRoleDTO = z.infer<typeof updateRoleSchema>;
export type UpdateRolePermissionsDTO = z.infer<typeof updateRolePermissionsSchema>;
