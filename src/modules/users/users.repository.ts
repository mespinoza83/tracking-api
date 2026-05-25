import { prisma } from "../../config/prisma";
import { Prisma } from "@prisma/client";
import { CreateUserDTO } from "./users.schema";

type CreateUserData = Omit<CreateUserDTO, "password"> & { password: string };

export class UsersRepository {
    async findUserByEmail(email: string) {
        return await prisma.user.findUnique({
            where: {
                email
            }
        })
    }

    async create(data: CreateUserData) {
        return prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                password: data.password,
                roles: {
                    create: data.roleIds.map((roleId: number) => ({
                        role: { connect: { id: roleId } }
                    }))
                }
            }
        })
    }

    async findAll(params: {skip?: number, take?: number, search?: string}) {
        const where: Prisma.UserWhereInput = {
            ...(params.search && {
                OR: [
                    { name: { contains: params.search, mode: "insensitive" } },
                    { email: { contains: params.search, mode: "insensitive" } }
                ]
            })
        };

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                skip: params.skip,
                take: params.take,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    isActive: true,
                    createdAt: true,
                    roles: {
                        select: {
                            role: {
                                select: {
                                    id: true,
                                    name: true
                                }
                            }
                        }
                    }
                },
                orderBy: {
                    createdAt: "desc"
                }
            }),
            prisma.user.count({ where })
        ]);

        return { users, total }
    }

    async findById(id: number) {
        return prisma.user.findFirst({
            where: { 
                id
            },
            select: {
                id: true,
                name: true,
                email: true,
                isActive: true,
                createdAt: true,
                roles: {
                    select: {
                        role: {
                            select: {
                                id: true,
                                name: true
                            }
                        }
                    }
                }
            }
        })
    }

    /*
     * update
     */
    async update(id: number, data: any) {
        return prisma.user.update({
            where: { id },
            data
        })
    }

    /*
     * delete 
     */
    async softDelete(id: number) {
        return prisma.$transaction(async tx => {
            const user = await tx.user.update({
                where: { id },
                data: { isActive: false, deletedAt: new Date() }
            });

            await tx.refreshToken.deleteMany({
                where: { userId: id }
            });

            return user;
        });
    }
}
