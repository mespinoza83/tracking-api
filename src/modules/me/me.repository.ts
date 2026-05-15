import { prisma } from "../../config/prisma";

export class MeRepository {
    async getMenu(userId: number) {
        return prisma.module.findMany({
            where: {
                permissions: {
                    some: {
                        permission: {
                            roles: {
                                some: {
                                    role: {
                                        users: {
                                            some: {
                                                userId
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            select: {
                id: true,
                name: true,
                icon: true,
                route: true
            },
            distinct: ["id"],
            orderBy: {
                id: "asc"
            }
        });
    }
}