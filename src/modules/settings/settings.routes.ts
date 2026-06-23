import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { permissionMiddleware } from "../../shared/middlewares/permission.middleware";
import { SettingsController } from "./settings.controller";

const router = Router();
const controller = new SettingsController();

router.get("/", authMiddleware, permissionMiddleware("settings.read"), controller.find);
router.put("/", authMiddleware, permissionMiddleware("settings.update"), controller.update);

export default router;
