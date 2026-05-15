import { Request, Response } from "express";
import { MeService } from "./me.service";

const service = new MeService();

export class MeController {
    getMenu = async (req: Request, res: Response) => {
        const result = await service.getMenu(req.user!.userId);

        return res.json(result);
    };
}