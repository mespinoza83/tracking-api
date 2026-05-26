import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { AuthRepository } from "../../modules/auth/auth.repository";
import { redis } from "../../config/redis";

const repository = new AuthRepository();

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ message: "Authorization header missing" });
        }

        const [, token] = authHeader.split(" ");

        const blacklisted = await redis.get(`blacklist:${token}`).catch(error => {
            console.warn("Skipping token blacklist check:", error.message);
            return null;
        });

        if (blacklisted) {
            return res.status(401).json({ message: "Token has been revoked" });
        }

        const decoded: any = jwt.verify(token, env.JWT_SECRET) as any;
        const user = await repository.findUserPermissions(decoded.userId);

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        const permissions = user.roles.flatMap(item => item.role.permissions.map(rp => rp.permission.code));

        const roles = user.roles.map(item => item.role.name);

        req.user = {
            userId: decoded.userId,
            permissions: [...new Set(permissions)],
            roles
        };

        next();
    } catch (error) {
        console.error(error);
        return res.status(401).json({ message: "Invalid token" });
    }
}
