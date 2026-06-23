import { Request, Response } from "express";
import { ShippingMethodsService } from "./shipping-methods.service";
import {
    createShippingMethodSchema,
    shippingMethodPaginationSchema,
    shippingMethodParamSchema,
    updateShippingMethodSchema
} from "./shipping-methods.schema";

const service = new ShippingMethodsService();

export class ShippingMethodsController {
    findAll = async (req: Request, res: Response) => {
        const query = shippingMethodPaginationSchema.parse(req.query);
        const result = await service.findAll(query);
        return res.json(result);
    };

    findById = async (req: Request, res: Response) => {
        const params = shippingMethodParamSchema.parse(req.params);
        const result = await service.findById(params.id);
        return res.json(result);
    };

    create = async (req: Request, res: Response) => {
        const body = createShippingMethodSchema.parse(req.body);
        const result = await service.create(body);
        return res.status(201).json(result);
    };

    update = async (req: Request, res: Response) => {
        const params = shippingMethodParamSchema.parse(req.params);
        const body = updateShippingMethodSchema.parse(req.body);
        const result = await service.update(params.id, body);
        return res.json(result);
    };

    delete = async (req: Request, res: Response) => {
        const params = shippingMethodParamSchema.parse(req.params);
        const result = await service.delete(params.id);
        return res.json(result);
    };
}
