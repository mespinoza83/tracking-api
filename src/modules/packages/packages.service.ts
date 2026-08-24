import { AppError } from "../../shared/errors/AppError";
import { AuthUser } from "../../shared/types/auth-user.type";
import { ForbiddenError } from "../../shared/errors/ForbiddenError";
import { NotFoundError } from "../../shared/errors/NotFoundError";
import { CreatePackageDTO, PackagesQueryDTO, UpdatePackageDTO, PayPackageDTO } from "./packages.schema";
import { PackagesRepository } from "./packages.repository";

const repository = new PackagesRepository();

export class PackagesService {
    async create(data: CreatePackageDTO) {
        const shippingMethod = await this.validateRelations(
            data.clientId,
            data.productStatusId,
            data.productTypeId,
            data.shippingMethodId
        );
        const barcode = this.normalizeBarcode(data.barcode);
        await this.validateBarcodeAvailable(barcode);

        const shippingCost = this.calculateShippingCost(data.weight, shippingMethod?.pricePerPound);
        const invoice = await this.calculateInvoice(shippingCost);

        return repository.create({
            ...data,
            code: this.normalizeCode(data.code),
            barcode,
            shippingCost,
            ...invoice,
            paidAt: data.isPaid ? new Date() : null
        });
    }

    async findAll(query: PackagesQueryDTO) {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;
        const result = await repository.findAll({
            ...query,
            skip,
            take: limit
        });

        return {
            data: result.packages,
            meta: {
                page,
                limit,
                total: result.total,
                totalPages: Math.ceil(result.total / limit)
            }
        };
    }

    async findAllForUser(query: PackagesQueryDTO, authUser: AuthUser) {
        if (authUser.roles.includes("CLIENT")) {
            const clientId = await this.getAuthClientId(authUser);
            return this.findAll({ ...query, clientId });
        }

        return this.findAll(query);
    }

    async findMine(query: PackagesQueryDTO, authUser: AuthUser) {
        const clientId = await this.getAuthClientId(authUser);
        return this.findAll({ ...query, clientId });
    }

    async findById(id: number) {
        const packageItem = await repository.findById(id);
        if (!packageItem) throw new NotFoundError("Package not found");

        return packageItem;
    }

    async findByIdForUser(id: number, authUser: AuthUser) {
        const packageItem = await this.findById(id);

        if (authUser.roles.includes("CLIENT")) {
            const clientId = await this.getAuthClientId(authUser);
            if (packageItem.clientId !== clientId) {
                throw new ForbiddenError("You cannot access this package");
            }
        }

        return packageItem;
    }

    async findMineById(id: number, authUser: AuthUser) {
        const clientId = await this.getAuthClientId(authUser);
        const packageItem = await this.findById(id);

        if (packageItem.clientId !== clientId) {
            throw new ForbiddenError("You cannot access this package");
        }

        return packageItem;
    }

    async update(id: number, data: UpdatePackageDTO) {
        const packageItem = await repository.findById(id);
        if (!packageItem) throw new NotFoundError("Package not found");
        const barcode = this.normalizeBarcode(data.barcode);
        await this.validateBarcodeAvailable(barcode, id);

        const shippingMethod = await this.validateRelations(
            data.clientId,
            data.productStatusId,
            data.productTypeId,
            data.shippingMethodId
        );
        const nextWeight = data.weight ?? packageItem.weight;
        const nextShippingMethodId = data.shippingMethodId ?? packageItem.shippingMethodId;
        const shippingCost =
            data.weight !== undefined || data.shippingMethodId !== undefined
                ? this.calculateShippingCost(
                    nextWeight,
                    shippingMethod?.pricePerPound ?? packageItem.shippingMethod?.pricePerPound
                )
                : undefined;
        const invoice =
            shippingCost !== undefined
                ? await this.calculateInvoice(shippingCost)
                : {};

        return repository.update(id, {
            ...data,
            ...(data.code && { code: this.normalizeCode(data.code) }),
            ...(barcode && { barcode }),
            ...(nextShippingMethodId && shippingCost !== undefined && { shippingCost }),
            ...invoice,
            ...(data.isPaid === true && { paidAt: packageItem.paidAt ?? new Date() }),
            ...(data.isPaid === false && { paidAt: null }),
            ...(data.isActive === true && { deletedAt: null }),
            ...(data.isActive === false && { deletedAt: new Date() })
        });
    }

    async pay(id: number, data: PayPackageDTO) {
        const packageItem = await repository.findById(id);
        if (!packageItem) throw new NotFoundError("Package not found");

        const invoice = await this.calculateInvoice(packageItem.shippingCost);

        return repository.update(id, {
            ...invoice,
            isPaid: true,
            paidAt: data.paidAt ?? new Date()
        });
    }

    async delete(id: number) {
        const packageItem = await repository.findById(id);
        if (!packageItem) throw new NotFoundError("Package not found");

        await repository.update(id, {
            isActive: false,
            deletedAt: new Date()
        });

        return { success: true };
    }

    private normalizeCode(code?: string) {
        return code?.trim().toUpperCase() || `PKG-${Date.now().toString(36).toUpperCase()}`;
    }

    private normalizeBarcode(barcode?: string) {
        return barcode?.trim() || undefined;
    }

    private async validateBarcodeAvailable(barcode?: string, currentPackageId?: number) {
        if (!barcode) return;

        const packageItem = await repository.findByBarcode(barcode);
        if (packageItem && packageItem.id !== currentPackageId) {
            throw new AppError("Barcode is already assigned to another package", 409);
        }
    }

    private async getAuthClientId(authUser: AuthUser) {
        if (!authUser.roles.includes("CLIENT")) {
            throw new ForbiddenError("Only clients can access this resource");
        }

        const client = await repository.findClientByUserId(authUser.userId);
        if (!client) {
            throw new ForbiddenError("Authenticated user is not linked to an active client");
        }

        return client.id;
    }

    private calculateShippingCost(weight?: unknown, pricePerPound?: unknown) {
        if (!weight || !pricePerPound) return undefined;

        return Number((Number(weight) * Number(pricePerPound)).toFixed(2));
    }

    private async calculateInvoice(shippingCost?: unknown) {
        const subtotal = Number(shippingCost || 0);
        const settings = await repository.findSettings();
        const taxRate = Number(settings?.taxRate || 0);
        const taxAmount = Number((subtotal * (taxRate / 100)).toFixed(2));

        return {
            taxRate,
            taxAmount,
            totalAmount: Number((subtotal + taxAmount).toFixed(2))
        };
    }

    private async validateRelations(
        clientId?: number,
        productStatusId?: number,
        productTypeId?: number,
        shippingMethodId?: number
    ) {
        let shippingMethod: Awaited<ReturnType<PackagesRepository["findShippingMethodById"]>> | undefined;

        if (clientId) {
            const client = await repository.findClientById(clientId);
            if (!client) throw new AppError("Client does not exist or is inactive", 400);
        }

        if (productStatusId) {
            const status = await repository.findProductStatusById(productStatusId);
            if (!status) throw new AppError("Product status does not exist or is inactive", 400);
        }

        if (productTypeId) {
            const type = await repository.findProductTypeById(productTypeId);
            if (!type) throw new AppError("Product type does not exist or is inactive", 400);
        }

        if (shippingMethodId) {
            shippingMethod = await repository.findShippingMethodById(shippingMethodId);
            if (!shippingMethod) throw new AppError("Shipping method does not exist or is inactive", 400);
        }

        return shippingMethod;
    }
}
