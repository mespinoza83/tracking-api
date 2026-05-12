import { Request, Response, NextFunction } from "express";

export function permissionMiddleware(permission: string) {
    return (req: Request, res: Response, next: NextFunction) => {
        const permissions = req.user?.permissions || [];

        if (!permissions.includes(permission)) {
            return res.status(403).json({ message: "Forbidden" });
        }

        next();
    };
}