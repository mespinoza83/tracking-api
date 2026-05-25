import { AppError } from "../../shared/errors/AppError";
import { NotFoundError } from "../../shared/errors/NotFoundError";
import { CreateRoleDTO, UpdateRoleDTO, UpdateRolePermissionsDTO } from "./roles.schema";
import { RolesRepository } from "./roles.repository";

const repository = new RolesRepository();

export class RolesService {
    async findAll() {
        const roles = await repository.findAll();
        return roles.map(role => this.formatRole(role));
    }

    async findById(id: number) {
        const role = await repository.findById(id);
        if (!role) throw new NotFoundError("Role not found");

        return this.formatRole(role);
    }

    async getMatrix() {
        const { roles, permissions } = await repository.findMatrixData();

        return {
            roles: roles.map(role => ({
                id: role.id,
                name: role.name,
                permissionIds: role.permissions.map(item => item.permissionId)
            })),
            permissions: permissions.map(permission => ({
                id: permission.id,
                code: permission.code,
                description: permission.description,
                modules: permission.modules.map(item => item.module)
            }))
        };
    }

    async create(data: CreateRoleDTO) {
        const permissionIds = await this.validatePermissions(data.permissionIds);
        const role = await repository.create({ ...data, permissionIds });

        return this.formatRole(role);
    }

    async update(id: number, data: UpdateRoleDTO) {
        const role = await repository.findById(id);
        if (!role) throw new NotFoundError("Role not found");

        const permissionIds = data.permissionIds
            ? await this.validatePermissions(data.permissionIds)
            : undefined;

        const updatedRole = await repository.update(id, { ...data, permissionIds });
        return this.formatRole(updatedRole);
    }

    async updatePermissions(id: number, data: UpdateRolePermissionsDTO) {
        return this.update(id, { permissionIds: data.permissionIds });
    }

    async delete(id: number) {
        const role = await repository.findById(id);
        if (!role) throw new NotFoundError("Role not found");

        if (role.name === "SUPER_ADMIN") {
            throw new AppError("SUPER_ADMIN role cannot be deleted", 400);
        }

        if (role._count.users > 0) {
            throw new AppError("Role has assigned users", 409);
        }

        await repository.delete(id);
        return { success: true };
    }

    private async validatePermissions(permissionIds: number[]) {
        const uniquePermissionIds = [...new Set(permissionIds)];
        if (uniquePermissionIds.length === 0) {
            return [];
        }

        const permissions = await repository.findPermissionsByIds(uniquePermissionIds);
        if (permissions.length !== uniquePermissionIds.length) {
            throw new AppError("One or more permissions do not exist", 400);
        }

        return uniquePermissionIds;
    }

    private formatRole(role: any) {
        return {
            id: role.id,
            name: role.name,
            createdAt: role.createdAt,
            updatedAt: role.updatedAt,
            usersCount: role._count?.users ?? 0,
            permissions: role.permissions.map((item: any) => ({
                id: item.permission.id,
                code: item.permission.code,
                description: item.permission.description,
                modules: item.permission.modules?.map((permissionModule: any) => permissionModule.module) ?? []
            }))
        };
    }
}
