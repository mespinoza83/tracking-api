import { Router } from "express";
import { AuthController } from "./auth.controller";
import { ro } from "zod/locales";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { authRateLimit } from "../../shared/middlewares/rateLimit.middleware";

const router = Router();
const controller = new AuthController();

router.post("/login", authRateLimit, controller.login);
router.post("/refresh", controller.refresh);
router.post("/logout", authMiddleware, controller.logout);

export default router;