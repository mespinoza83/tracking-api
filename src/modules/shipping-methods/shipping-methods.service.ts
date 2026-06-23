import { NotFoundError } from "../../shared/errors/NotFoundError";
import { ShippingMethodsRepository } from "./shipping-methods.repository";
import {
    CreateShippingMethodDTO,
    ShippingMethodQueryDTO,
    UpdateShippingMethodDTO
} from "./shipping-methods.schema";

const repository = new ShippingMethodsRepository();

export class ShippingMethodsService {
    async findAll(query: ShippingMethodQueryDTO) {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;
        const params = {
            skip,
            take: limit,
            search: query.search,
            isActive: query.isActive
        };

        const [items, total] = await Promise.all([
            repository.findAll(params),
            repository.count(params)
        ]);

        return {
            data: items,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    async findById(id: number) {
        const method = await repository.findById(id);
        if (!method) throw new NotFoundError("Shipping method not found");

        return method;
    }

    async create(data: CreateShippingMethodDTO) {
        return repository.create({
            code: data.code.trim().toUpperCase(),
            name: data.name.trim(),
            pricePerPound: data.pricePerPound
        });
    }

    async update(id: number, data: UpdateShippingMethodDTO) {
        const method = await repository.findById(id);
        if (!method) throw new NotFoundError("Shipping method not found");

        return repository.update(id, {
            ...data,
            ...(data.code && { code: data.code.trim().toUpperCase() }),
            ...(data.name && { name: data.name.trim() }),
            ...(data.isActive === true && { deletedAt: null }),
            ...(data.isActive === false && { deletedAt: new Date() })
        });
    }

    async delete(id: number) {
        const method = await repository.findById(id);
        if (!method) throw new NotFoundError("Shipping method not found");

        await repository.update(id, {
            isActive: false,
            deletedAt: new Date()
        });

        return { success: true };
    }
}
