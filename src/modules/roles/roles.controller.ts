import { Request, Response } from "express";
import { RolesService } from "./roles.service";
import {
    createRoleSchema,
    roleParamSchema,
    updateRolePermissionsSchema,
    updateRoleSchema
} from "./roles.schema";

const service = new RolesService();

export class RolesController {
    findAll = async (req: Request, res: Response) => {
        const result = await service.findAll();
        return res.json(result);
    };

    findById = async (req: Request, res: Response) => {
        const params = roleParamSchema.parse(req.params);
        const result = await service.findById(params.id);
        return res.json(result);
    };

    matrix = async (req: Request, res: Response) => {
        const result = await service.getMatrix();
        return res.json(result);
    };

    create = async (req: Request, res: Response) => {
        const body = createRoleSchema.parse(req.body);
        const result = await service.create(body);
        return res.status(201).json(result);
    };

    update = async (req: Request, res: Response) => {
        const params = roleParamSchema.parse(req.params);
        const body = updateRoleSchema.parse(req.body);
        const result = await service.update(params.id, body);
        return res.json(result);
    };

    updatePermissions = async (req: Request, res: Response) => {
        const params = roleParamSchema.parse(req.params);
        const body = updateRolePermissionsSchema.parse(req.body);
        const result = await service.updatePermissions(params.id, body);
        return res.json(result);
    };

    delete = async (req: Request, res: Response) => {
        const params = roleParamSchema.parse(req.params);
        const result = await service.delete(params.id);
        return res.json(result);
    };
}
