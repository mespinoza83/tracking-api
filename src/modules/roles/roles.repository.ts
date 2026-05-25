import { prisma } from "../../config/prisma";
import { CreateRoleDTO, UpdateRoleDTO } from "./roles.schema";

export class RolesRepository {
    async findAll() {
        return prisma.role.findMany({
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
                },
                _count: {
                    select: {
                        users: true
                    }
                }
            },
            orderBy: {
                name: "asc"
            }
        });
    }

    async findById(id: number) {
        return prisma.role.findUnique({
            where: { id },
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
                },
                _count: {
                    select: {
                        users: true
                    }
                }
            }
        });
    }

    async findPermissionsByIds(permissionIds: number[]) {
        return prisma.permission.findMany({
            where: {
                id: {
                    in: permissionIds
                }
            },
            select: {
                id: true
            }
        });
    }

    async findMatrixData() {
        const [roles, permissions] = await Promise.all([
            prisma.role.findMany({
                include: {
                    permissions: {
                        select: {
                            permissionId: true
                        }
                    }
                },
                orderBy: {
                    name: "asc"
                }
            }),
            prisma.permission.findMany({
                include: {
                    modules: {
                        include: {
                            module: true
                        }
                    }
                },
                orderBy: {
                    code: "asc"
                }
            })
        ]);

        return { roles, permissions };
    }

    async create(data: CreateRoleDTO) {
        return prisma.role.create({
            data: {
                name: data.name,
                permissions: {
                    create: data.permissionIds.map(permissionId => ({
                        permission: {
                            connect: { id: permissionId }
                        }
                    }))
                }
            },
            include: {
                permissions: {
                    include: {
                        permission: true
                    }
                }
            }
        });
    }

    async update(id: number, data: UpdateRoleDTO) {
        return prisma.$transaction(async tx => {
            await tx.role.update({
                where: { id },
                data: {
                    name: data.name
                }
            });

            if (data.permissionIds) {
                await tx.rolePermission.deleteMany({
                    where: { roleId: id }
                });

                if (data.permissionIds.length > 0) {
                    await tx.rolePermission.createMany({
                        data: data.permissionIds.map(permissionId => ({
                            roleId: id,
                            permissionId
                        }))
                    });
                }
            }

            return tx.role.findUnique({
                where: { id },
                include: {
                    permissions: {
                        include: {
                            permission: true
                        }
                    }
                }
            });
        });
    }

    async delete(id: number) {
        return prisma.role.delete({
            where: { id }
        });
    }
}
