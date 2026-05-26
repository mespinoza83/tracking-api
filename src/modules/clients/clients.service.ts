import { AppError } from "../../shared/errors/AppError";
import { NotFoundError } from "../../shared/errors/NotFoundError";
import { ClientsRepository } from "./clients.repository";
import { CreateClientDTO, UpdateClientDTO } from "./clients.schema";

const repository = new ClientsRepository();

export class ClientsService {
    async create(data: CreateClientDTO) {
        await this.validateUser(data.userId);

        return repository.create({
            ...data,
            code: this.normalizeCode(data.code)
        });
    }

    async findAll(query: { page: number; limit: number; search?: string; isActive?: boolean }) {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;
        const result = await repository.findAll({
            skip,
            take: limit,
            search: query.search,
            isActive: query.isActive
        });

        return {
            data: result.clients,
            meta: {
                page,
                limit,
                total: result.total,
                totalPages: Math.ceil(result.total / limit)
            }
        };
    }

    async findById(id: number) {
        const client = await repository.findById(id);
        if (!client) throw new NotFoundError("Client not found");

        return client;
    }

    async update(id: number, data: UpdateClientDTO) {
        const client = await repository.findById(id);
        if (!client) throw new NotFoundError("Client not found");

        await this.validateUser(data.userId);

        return repository.update(id, {
            ...data,
            ...(data.code && { code: this.normalizeCode(data.code) }),
            ...(data.isActive === true && { deletedAt: null }),
            ...(data.isActive === false && { deletedAt: new Date() })
        });
    }

    async delete(id: number) {
        const client = await repository.findById(id);
        if (!client) throw new NotFoundError("Client not found");

        await repository.update(id, {
            isActive: false,
            deletedAt: new Date()
        });

        return { success: true };
    }

    private normalizeCode(code?: string) {
        return code?.trim().toUpperCase() || `CLI-${Date.now().toString(36).toUpperCase()}`;
    }

    private async validateUser(userId?: number) {
        if (!userId) return;

        const user = await repository.findUserById(userId);
        if (!user) {
            throw new AppError("User does not exist", 400);
        }
    }
}
