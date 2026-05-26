import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { CreateClientDTO, UpdateClientDTO } from "./clients.schema";

type FindAllParams = {
    skip?: number;
    take?: number;
    search?: string;
    isActive?: boolean;
};

export class ClientsRepository {
    async findAll(params: FindAllParams) {
        const where: Prisma.ClientWhereInput = {
            ...(params.isActive !== undefined && { isActive: params.isActive }),
            ...(params.search && {
                OR: [
                    { code: { contains: params.search, mode: "insensitive" } },
                    { firstName: { contains: params.search, mode: "insensitive" } },
                    { lastName: { contains: params.search, mode: "insensitive" } },
                    { companyName: { contains: params.search, mode: "insensitive" } },
                    { email: { contains: params.search, mode: "insensitive" } },
                    { phone: { contains: params.search, mode: "insensitive" } },
                    { documentNumber: { contains: params.search, mode: "insensitive" } }
                ]
            })
        };

        const [clients, total] = await Promise.all([
            prisma.client.findMany({
                where,
                skip: params.skip,
                take: params.take,
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                },
                orderBy: {
                    createdAt: "desc"
                }
            }),
            prisma.client.count({ where })
        ]);

        return { clients, total };
    }

    async findById(id: number) {
        return prisma.client.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        isActive: true
                    }
                }
            }
        });
    }

    async findUserById(userId: number) {
        return prisma.user.findUnique({
            where: { id: userId },
            select: { id: true }
        });
    }

    async create(data: CreateClientDTO & { code: string }) {
        return prisma.client.create({
            data
        });
    }

    async update(id: number, data: Prisma.ClientUpdateInput) {
        return prisma.client.update({
            where: { id },
            data
        });
    }
}
