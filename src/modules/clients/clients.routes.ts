import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { permissionMiddleware } from "../../shared/middlewares/permission.middleware";
import { ClientsController } from "./clients.controller";

const router = Router();
const controller = new ClientsController();

router.get("/", authMiddleware, permissionMiddleware("clients.read"), controller.findAll);
router.get("/:id", authMiddleware, permissionMiddleware("clients.read"), controller.findById);
router.post("/", authMiddleware, permissionMiddleware("clients.create"), controller.create);
router.put("/:id", authMiddleware, permissionMiddleware("clients.update"), controller.update);
router.delete("/:id", authMiddleware, permissionMiddleware("clients.delete"), controller.delete);

export default router;
