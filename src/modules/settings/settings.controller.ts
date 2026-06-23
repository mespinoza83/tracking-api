import { Request, Response } from "express";
import { SettingsService } from "./settings.service";
import { updateSettingsSchema } from "./settings.schema";

const service = new SettingsService();

export class SettingsController {
    find = async (_req: Request, res: Response) => {
        const settings = await service.find();
        return res.json(settings);
    };

    update = async (req: Request, res: Response) => {
        const body = updateSettingsSchema.parse(req.body);
        const settings = await service.update(body);
        return res.json(settings);
    };
}
