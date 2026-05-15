import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { MeController } from "./me.controller";

const router = Router();
const controller = new MeController();

router.get("/menu", authMiddleware, controller.getMenu);

export default router;