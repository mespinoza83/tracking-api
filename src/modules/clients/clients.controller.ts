import { Request, Response } from "express";
import { ClientsService } from "./clients.service";
import {
    clientParamSchema,
    clientsPaginationSchema,
    createClientSchema,
    updateClientSchema
} from "./clients.schema";

const service = new ClientsService();

export class ClientsController {
    create = async (req: Request, res: Response) => {
        const body = createClientSchema.parse(req.body);
        const result = await service.create(body);
        return res.status(201).json(result);
    };

    findAll = async (req: Request, res: Response) => {
        const query = clientsPaginationSchema.parse(req.query);
        const result = await service.findAll(query);
        return res.json(result);
    };

    findById = async (req: Request, res: Response) => {
        const params = clientParamSchema.parse(req.params);
        const result = await service.findById(params.id);
        return res.json(result);
    };

    update = async (req: Request, res: Response) => {
        const params = clientParamSchema.parse(req.params);
        const body = updateClientSchema.parse(req.body);
        const result = await service.update(params.id, body);
        return res.json(result);
    };

    delete = async (req: Request, res: Response) => {
        const params = clientParamSchema.parse(req.params);
        const result = await service.delete(params.id);
        return res.json(result);
    };
}
