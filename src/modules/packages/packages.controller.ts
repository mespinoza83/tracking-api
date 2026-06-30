import { Request, Response } from "express";
import { PackagesService } from "./packages.service";
import {
    createPackageSchema,
    packageParamSchema,
    packagesPaginationSchema,
    payPackageSchema,
    updatePackageSchema
} from "./packages.schema";
import { PackageInvoiceService } from "./package-invoice.service";

const service = new PackagesService();
const invoiceService = new PackageInvoiceService();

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

    invoice = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const result = await invoiceService.generateForUser(params.id, req.user!);

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="${result.filename}"`);
        res.setHeader("Content-Length", result.pdf.length);

        return res.send(result.pdf);
    };

    mineInvoice = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const result = await invoiceService.generateMine(params.id, req.user!);

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="${result.filename}"`);
        res.setHeader("Content-Length", result.pdf.length);

        return res.send(result.pdf);
    };

    update = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const body = updatePackageSchema.parse(req.body);
        const result = await service.update(params.id, body);
        return res.json(result);
    };

    pay = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const body = payPackageSchema.parse(req.body);
        const result = await service.pay(params.id, body);
        return res.json(result);
    };

    delete = async (req: Request, res: Response) => {
        const params = packageParamSchema.parse(req.params);
        const result = await service.delete(params.id);
        return res.json(result);
    };
}
