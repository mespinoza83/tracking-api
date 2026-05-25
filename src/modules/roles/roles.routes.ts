import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { permissionMiddleware } from "../../shared/middlewares/permission.middleware";
import { RolesController } from "./roles.controller";

const router = Router();
const controller = new RolesController();

router.get("/", authMiddleware, permissionMiddleware("roles.read"), controller.findAll);
router.get("/matrix", authMiddleware, permissionMiddleware("roles.read"), controller.matrix);
router.get("/:id", authMiddleware, permissionMiddleware("roles.read"), controller.findById);
router.post("/", authMiddleware, permissionMiddleware("roles.create"), controller.create);
router.put("/:id", authMiddleware, permissionMiddleware("roles.update"), controller.update);
router.put("/:id/permissions", authMiddleware, permissionMiddleware("roles.update"), controller.updatePermissions);
router.delete("/:id", authMiddleware, permissionMiddleware("roles.delete"), controller.delete);

export default router;
