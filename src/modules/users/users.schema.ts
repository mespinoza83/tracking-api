import { z } from "zod";

export const createUserSchema = z.object({
    name: z.string().min(3),
    email: z.string().email(),
    password: z.string().min(8),
    roleIds: z.array(z.number().int().positive())
}).strict();

export const updateUserSchema = z.object({
    name: z.string().min(3).optional(),
    email: z.string().email().optional(),
    password: z.string().min(8).optional(),
    roleIds: z.array(z.number().int().positive()).optional(),
    isActive: z.boolean().optional()
}).strict();

export const paginationSchema = z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().optional()
});

export const idParamSchema = z.object({
    id: z.coerce.number().int().positive()
});

export const userResponseSchema = z.object({
    id: z.number(),
    name: z.string(),
    email: z.string().email(),
    isActive: z.boolean(),
    roles: z.array(z.object({
        id: z.number(),
        name: z.string()
    }))
});

export type CreateUserDTO = z.infer<typeof createUserSchema>;
export type UpdateUserDTO = z.infer<typeof updateUserSchema>;
export type UserResponseDTO = z.infer<typeof userResponseSchema>;
