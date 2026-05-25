import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { loginSchema, refreshSchema } from './auth.schema';

const service = new AuthService();

export class AuthController {
    async login(req: Request, res: Response) {
        const body = loginSchema.parse(req.body);
        const result = await service.login(body.email, body.password);

        return res.json(result);
    }

    async refresh (req: Request, res: Response) {
        const body = refreshSchema.parse(req.body);
        const result = await service.refresh(body.refreshToken);
        return res.json(result);
    }

    logout = async (req: Request, res: Response) => {
        const token = req.headers.authorization ?.split(" ")[1];

        if(!token) {
            return res.status(400).json({ message: "Token is required" });
        }

        await service.logout(token, req.user!.userId);
        return res.json({success: true});
    }
}
