import bcrypt from "bcrypt";
import { UsersRepository } from "./users.repository";
import { NotFoundError } from "../../shared/errors/NotFoundError";
import { prisma } from "../../config/prisma";
import { CreateUserDTO, UpdateUserDTO } from "./users.schema";

const repository = new UsersRepository();

export class UsersService {
    async create(data: CreateUserDTO){
        const hashedPassword = await bcrypt.hash(data.password, 10);
        return repository.create({ ...data, password: hashedPassword });
    }

    async findAll(query: { page: number; limit: number; search?: string }) {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;
        const result = await repository.findAll({ skip, take: limit, search: query.search });

        return {
            data: result.users,
            meta: {
                page,
                limit,
                total: result.total,
                totalPages: Math.ceil(result.total / limit)
            }
        };
    }

    async findById(id: number) {
        const user = await repository.findById(id);
        if (!user) throw new NotFoundError("User not found");
        return user;
    }

    /*
     * update
     */
    async update(id: number, data: UpdateUserDTO) {
        const existingUser = await repository.findById(id);
        if (!existingUser) throw new NotFoundError("User not found");

        /* 
         * Hash Password
         */
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }

        const updateUser = await prisma.$transaction(async tx => {
            /*
             * UPDATE DATA
             */
            const updateData = {
                name: data.name,
                email: data.email,
                password: data.password,
                isActive: data.isActive,
                ...(data.isActive === true && { deletedAt: null }),
                ...(data.isActive === false && { deletedAt: new Date() })
            };

            await tx.user.update({
                where: { id },
                data: updateData
            });

            if (data.isActive === false) {
                await tx.refreshToken.deleteMany({
                    where: { userId: id }
                });
            }

            /*
             * UPDATE ROLES
             */
            if (data.roleIds) {
                await tx.userRole.deleteMany({
                    where: { userId: id }
                });

                if (data.roleIds.length > 0) {
                    await tx.userRole.createMany({
                        data: data.roleIds.map((roleId: number) => ({ userId: id, roleId}))
                    });
                }
            }

            return await tx.user.findUnique({
                where: { id },
                include: {
                    roles: {
                        include: {
                            role: true
                        }
                    }
                }
            });
        });
        return updateUser;
    }

    /*
     * delete
     */
    async delete(id: number) {
        const user = await repository.findById(id);
        if (!user) throw new NotFoundError("User not found");

        await repository.softDelete(id);
        return { success: true };
    }
}
