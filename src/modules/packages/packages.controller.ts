import { Request, Response } from "express";
import { PackagesService } from "./packages.service";
import {
    createPackageSchema,
    packageParamSchema,
    packagesPaginationSchema,
    updatePackageSchema
} from "./packages.schema";

const service = new PackagesService();

export class PackagesController {
    create = async (req: Request, res: Response) => {
        const body = createPackageSchema.parse(req.body);
        const result = await service.create(body);
        return res.status(201).json(result);
    };

    findAll = async (req: Request, res: Response) => {
        const query = packagesPaginationSchema.parse(req.query);
        const result = await service.findAllForUser(query, req.user!);
        return res.json(result);
    };

    findMine = async (req: Request, res: Response) => {
        const query = packagesPaginationSchema.parse(req.query);
        const result = await service.findMine(query, req.user!);
        return res.json(result);
    };

    findById = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const result = await service.findByIdForUser(params.id, req.user!);
        return res.json(result);
    };

    findMineById = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const result = await service.findMineById(params.id, req.user!);
        return res.json(result);
    };

    update = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const body = updatePackageSchema.parse(req.body);
        const result = await service.update(params.id, body);
        return res.json(result);
    };

    delete = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const result = await service.delete(params.id);
        return res.json(result);
    };
}
