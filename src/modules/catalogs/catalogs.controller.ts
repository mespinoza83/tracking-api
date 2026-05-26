import { Request, Response } from "express";
import { CatalogsService } from "./catalogs.service";
import {
    catalogPaginationSchema,
    catalogParamSchema,
    createCatalogItemSchema,
    updateCatalogItemSchema
} from "./catalogs.schema";

type CatalogKind = "product-statuses" | "product-types";

const service = new CatalogsService();

export class CatalogsController {
    constructor(private readonly kind: CatalogKind) {}

    findAll = async (req: Request, res: Response) => {
        const query = catalogPaginationSchema.parse(req.query);
        const result = await service.findAll(this.kind, query);
        return res.json(result);
    };

    findById = async (req: Request, res: Response) => {
        const params = catalogParamSchema.parse(req.params);
        const result = await service.findById(this.kind, params.id);
        return res.json(result);
    };

    create = async (req: Request, res: Response) => {
        const body = createCatalogItemSchema.parse(req.body);
        const result = await service.create(this.kind, body);
        return res.status(201).json(result);
    };

    update = async (req: Request, res: Response) => {
        const params = catalogParamSchema.parse(req.params);
        const body = updateCatalogItemSchema.parse(req.body);
        const result = await service.update(this.kind, params.id, body);
        return res.json(result);
    };

    delete = async (req: Request, res: Response) => {
        const params = catalogParamSchema.parse(req.params);
        const result = await service.delete(this.kind, params.id);
        return res.json(result);
    };
}
