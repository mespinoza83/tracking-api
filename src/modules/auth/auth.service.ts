import { AuthRepository } from "./auth.repository";
import { comparePassword } from "../../shared/utils/hash";
import { generateAccessToken, generateRefreshToken } from "../../shared/utils/jwt";
import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { UnauthorizedError } from "../../shared/errors/UnauthorizedError";
import { redis } from "../../config/redis";

const repository = new AuthRepository();

export class AuthService {
    async login (email: string, password: string) {
        const user = await repository.findUserByEmail(email);
        if (!user) {
            throw new UnauthorizedError("Invalid credentials");
        }
        
        const validPassword = await comparePassword(password, user.password);
        if (!validPassword) {
            throw new UnauthorizedError("Invalid credentials");
        }

        /*
         * ROLES
         */
        const roles = user.roles.map(item => item.role.name);

        /*
         * PERMISSIONS
         */
        const permissions = user.roles.flatMap(item => item.role.permissions.map(rp => rp.permission.code));

        /*
         * MODULES
         */
        const modules = user.roles.flatMap(item => item.role.permissions.flatMap(rp => rp.permission.modules.map(pm => pm.module)));

        /*
         * REMOVE DUPLICATES
         */
        const uniquePermissions = [...new Set(permissions)];
        const uniqueModules = Array.from(new Map(modules.map(module => [module.id, module])).values());

        /*
         * TOKENS
         */
        const accessToken = generateAccessToken({userId: user.id, permissions: uniquePermissions});
        const refreshToken = generateRefreshToken({userId: user.id});

        // Save refresh token in DB
        await repository.createRefreshToken({ token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });

        return {
            accessToken,
            refreshToken,
            user: { id: user.id, name: user.name, email: user.email }, 
            roles,
            permissions: uniquePermissions,
            modules: uniqueModules
        }
    }

    //refresh token logic
    async refresh (refreshToken: string) {
        const storedToken = await repository.findRefreshToken(refreshToken);
        if (!storedToken) {
            throw new UnauthorizedError("Invalid refresh token");
        }

        if (!storedToken.user.isActive || storedToken.user.deletedAt) {
            throw new UnauthorizedError("Invalid refresh token");
        }

        // Check if token is expired
        if (storedToken.expiresAt < new Date()) {
            throw new UnauthorizedError("Refresh token expired");
        }

        const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as any;
        if (storedToken.userId !== payload.userId) {
            throw new UnauthorizedError("Invalid refresh token");
        }

        const accessToken = generateAccessToken({ userId: payload.userId });
        return { accessToken };
    }

    async logout (token: string, userId: number) {
        /*
         * Decode JWT 
         */
        const decoded: any = jwt.decode(token);
        if (!decoded?.exp) {
            throw new UnauthorizedError("Invalid token");
        }

        /*
         * expiration unix 
         */
        const expiresIn = decoded.exp - Math.floor(Date.now() / 1000);
        if (expiresIn <= 0) {
            return;
        }

        /*
         * blacklist token 
         */
        await redis.set(
            `blacklist:${token}`,
            "true",
            "EX",
            expiresIn
        ).catch(error => {
            console.warn("Could not blacklist access token:", error.message);
        });

        await repository.deleteRefreshTokensByUserId(userId);
    }
}
