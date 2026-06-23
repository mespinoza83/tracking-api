import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";

type FindAllParams = {
    skip?: number;
    take?: number;
    search?: string;
    isActive?: boolean;
};

export class ShippingMethodsRepository {
    findAll(params: FindAllParams) {
        const where = this.buildWhere(params);

        return prisma.shippingMethod.findMany({
            where,
            skip: params.skip,
            take: params.take,
            orderBy: { name: "asc" }
        });
    }

    count(params: FindAllParams) {
        return prisma.shippingMethod.count({
            where: this.buildWhere(params)
        });
    }

    findById(id: number) {
        return prisma.shippingMethod.findUnique({
            where: { id }
        });
    }

    create(data: Prisma.ShippingMethodCreateInput) {
        return prisma.shippingMethod.create({ data });
    }

    update(id: number, data: Prisma.ShippingMethodUpdateInput) {
        return prisma.shippingMethod.update({
            where: { id },
            data
        });
    }

    private buildWhere(params: FindAllParams): Prisma.ShippingMethodWhereInput {
        return {
            ...(params.isActive !== undefined && { isActive: params.isActive }),
            ...(params.search && {
                OR: [
                    { code: { contains: params.search, mode: "insensitive" } },
                    { name: { contains: params.search, mode: "insensitive" } }
                ]
            })
        };
    }
}
