import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { CreateCatalogItemDTO } from "./catalogs.schema";

type CatalogModel = "productStatus" | "productType";

type FindAllParams = {
    skip?: number;
    take?: number;
    search?: string;
    isActive?: boolean;
};

export class CatalogsRepository {
    async findAll(model: CatalogModel, params: FindAllParams) {
        return this.delegate(model).findMany({
            where: this.buildWhere(params),
            skip: params.skip,
            take: params.take,
            orderBy: {
                name: "asc"
            }
        });
    }

    async count(model: CatalogModel, params: FindAllParams) {
        return this.delegate(model).count({
            where: this.buildWhere(params)
        });
    }

    async findById(model: CatalogModel, id: number) {
        return this.delegate(model).findUnique({
            where: { id }
        });
    }

    async create(model: CatalogModel, data: CreateCatalogItemDTO) {
        return this.delegate(model).create({
            data
        });
    }

    async update(model: CatalogModel, id: number, data: Prisma.ProductStatusUpdateInput | Prisma.ProductTypeUpdateInput) {
        return this.delegate(model).update({
            where: { id },
            data
        });
    }

    private buildWhere(params: FindAllParams) {
        return {
            ...(params.isActive !== undefined && { isActive: params.isActive }),
            ...(params.search && {
                name: { contains: params.search, mode: "insensitive" }
            })
        };
    }

    private delegate(model: CatalogModel) {
        return prisma[model] as any;
    }
}
