import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { permissionMiddleware } from "../../shared/middlewares/permission.middleware";
import { PackagesController } from "./packages.controller";

const router = Router();
const controller = new PackagesController();

router.get("/my", authMiddleware, controller.findMine);
router.get("/my/:id", authMiddleware, controller.findMineById);
router.get("/", authMiddleware, permissionMiddleware("packages.read"), controller.findAll);
router.get("/:id", authMiddleware, permissionMiddleware("packages.read"), controller.findById);
router.post("/", authMiddleware, permissionMiddleware("packages.create"), controller.create);
router.put("/:id", authMiddleware, permissionMiddleware("packages.update"), controller.update);
router.delete("/:id", authMiddleware, permissionMiddleware("packages.delete"), controller.delete);

export default router;
