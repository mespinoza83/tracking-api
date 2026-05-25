import { prisma } from '../../config/prisma';

export class AuthRepository {
    async findUserByEmail(email: string) {
        return prisma.user.findFirst({
            where: { email, isActive: true, deletedAt: null },
            include: {
                roles: {
                    include: {
                        role: {
                            include: {
                                permissions: {
                                    include: {
                                        permission: {
                                            include: {
                                                modules: {
                                                    include: {
                                                        module: true
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
    }

    async findUserPermissions(userId: number) {
        return prisma.user.findFirst({
            where: { id: userId, isActive: true, deletedAt: null },
            include: {
                roles: {
                    include: {
                        role: {
                            include: {
                                permissions: {
                                    include: {
                                        permission: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
    }

    async createRefreshToken(data: { token: string; userId: number; expiresAt: Date; }) {
        return prisma.refreshToken.create({ data });
    }

    async findRefreshToken(token: string) {
        return prisma.refreshToken.findUnique({
            where: { token },
            include: { user: true }
        });
    }

    async deleteRefreshTokensByUserId(userId: number) {
        return prisma.refreshToken.deleteMany({
            where: { userId }
        });
    }
}
