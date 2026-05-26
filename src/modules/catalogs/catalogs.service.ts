import { NotFoundError } from "../../shared/errors/NotFoundError";
import { CatalogsRepository } from "./catalogs.repository";
import { CatalogQueryDTO, CreateCatalogItemDTO, UpdateCatalogItemDTO } from "./catalogs.schema";

type CatalogKind = "product-statuses" | "product-types";
type CatalogModel = "productStatus" | "productType";

const repository = new CatalogsRepository();

export class CatalogsService {
    async findAll(kind: CatalogKind, query: CatalogQueryDTO) {
        const model = this.getModel(kind);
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
            repository.findAll(model, params),
            repository.count(model, params)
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

    async findById(kind: CatalogKind, id: number) {
        const model = this.getModel(kind);
        const item = await repository.findById(model, id);
        if (!item) throw new NotFoundError("Catalog item not found");

        return item;
    }

    async create(kind: CatalogKind, data: CreateCatalogItemDTO) {
        const model = this.getModel(kind);
        return repository.create(model, {
            name: data.name.trim()
        });
    }

    async update(kind: CatalogKind, id: number, data: UpdateCatalogItemDTO) {
        const model = this.getModel(kind);
        const item = await repository.findById(model, id);
        if (!item) throw new NotFoundError("Catalog item not found");

        return repository.update(model, id, {
            ...data,
            ...(data.name && { name: data.name.trim() }),
            ...(data.isActive === true && { deletedAt: null }),
            ...(data.isActive === false && { deletedAt: new Date() })
        });
    }

    async delete(kind: CatalogKind, id: number) {
        const model = this.getModel(kind);
        const item = await repository.findById(model, id);
        if (!item) throw new NotFoundError("Catalog item not found");

        await repository.update(model, id, {
            isActive: false,
            deletedAt: new Date()
        });

        return { success: true };
    }

    private getModel(kind: CatalogKind): CatalogModel {
        return kind === "product-statuses" ? "productStatus" : "productType";
    }
}
