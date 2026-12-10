import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { queueStatusChange } from "../webhooks/webhooks.service";
import { PackagesQueryDTO } from "./packages.schema";

type FindAllParams = PackagesQueryDTO & {
    skip?: number;
    take?: number;
};

export class PackagesRepository {
    async findAll(params: FindAllParams) {
        const where = this.buildWhere(params);

        const [packages, total] = await Promise.all([
            prisma.package.findMany({
                where,
                skip: params.skip,
                take: params.take,
                include: this.includeRelations(),
                orderBy: {
                    createdAt: "desc"
                }
            }),
            prisma.package.count({ where })
        ]);

        return { packages, total };
    }

    async findById(id: number) {
        return prisma.package.findUnique({
            where: { id },
            include: this.includeRelations()
        });
    }

    async findByBarcode(barcode: string) {
        return prisma.package.findUnique({
            where: { barcode },
            select: { id: true }
        });
    }

    async findClientById(clientId: number) {
        return prisma.client.findFirst({
            where: {
                id: clientId,
                isActive: true,
                deletedAt: null
            },
            select: { id: true }
        });
    }

    async findClientByUserId(userId: number) {
        return prisma.client.findFirst({
            where: {
                userId,
                isActive: true,
                deletedAt: null
            },
            select: { id: true }
        });
    }

    async findProductStatusById(productStatusId: number) {
        return prisma.productStatus.findFirst({
            where: {
                id: productStatusId,
                isActive: true,
                deletedAt: null
            },
            select: { id: true }
        });
    }

    async findProductTypeById(productTypeId: number) {
        return prisma.productType.findFirst({
            where: {
                id: productTypeId,
                isActive: true,
                deletedAt: null
            },
            select: { id: true }
        });
    }

    async findShippingMethodById(shippingMethodId: number) {
        return prisma.shippingMethod.findFirst({
            where: {
                id: shippingMethodId,
                isActive: true,
                deletedAt: null
            },
            select: {
                id: true,
                pricePerPound: true
            }
        });
    }

    async findSettings() {
        return prisma.systemSetting.findUnique({
            where: { id: 1 },
            select: {
                companyName: true,
                taxRate: true,
                currency: true,
                email: true,
                phone: true,
                address: true
            }
        });
    }

    async create(data: Prisma.PackageUncheckedCreateInput) {
        return prisma.package.create({
            data,
            include: this.includeRelations()
        });
    }

    async update(id: number, data: Prisma.PackageUpdateInput) {
        return prisma.$transaction(async tx => {
            await tx.$queryRaw`SELECT id FROM "Package" WHERE id = ${id} FOR UPDATE`;
            const before = await tx.package.findUniqueOrThrow({ where: { id } });
            const updated = await tx.package.update({ where: { id }, data, include: this.includeRelations() });
            await queueStatusChange(tx, updated, before.productStatusId, "api");
            return updated;
        });
    }

    private buildWhere(params: FindAllParams): Prisma.PackageWhereInput {
        return {
            ...(params.isActive !== undefined && { isActive: params.isActive }),
            ...(params.isPaid !== undefined && { isPaid: params.isPaid }),
            ...(params.clientId && { clientId: params.clientId }),
            ...(params.productStatusId && { productStatusId: params.productStatusId }),
            ...(params.productTypeId && { productTypeId: params.productTypeId }),
            ...(params.search && {
                OR: [
                    { code: { contains: params.search, mode: "insensitive" } },
                    { barcode: { contains: params.search, mode: "insensitive" } },
                    { trackingNumber: { contains: params.search, mode: "insensitive" } },
                    { description: { contains: params.search, mode: "insensitive" } },
                    { currentLocation: { contains: params.search, mode: "insensitive" } },
                    { client: { code: { contains: params.search, mode: "insensitive" } } },
                    { client: { firstName: { contains: params.search, mode: "insensitive" } } },
                    { client: { lastName: { contains: params.search, mode: "insensitive" } } },
                    { client: { companyName: { contains: params.search, mode: "insensitive" } } }
                ]
            })
        };
    }

    private includeRelations() {
        return {
            client: {
                select: {
                    id: true,
                    code: true,
                    type: true,
                    firstName: true,
                    lastName: true,
                    companyName: true,
                    email: true,
                    phone: true
                }
            },
            productStatus: true,
            productType: true,
            shippingMethod: true
        };
    }
}
