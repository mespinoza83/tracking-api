import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { permissionMiddleware } from "../../shared/middlewares/permission.middleware";
import { ShippingMethodsController } from "./shipping-methods.controller";

const router = Router();
const controller = new ShippingMethodsController();

router.get("/", authMiddleware, permissionMiddleware("catalogs.shipping-methods.read"), controller.findAll);
router.get("/:id", authMiddleware, permissionMiddleware("catalogs.shipping-methods.read"), controller.findById);
router.post("/", authMiddleware, permissionMiddleware("catalogs.shipping-methods.create"), controller.create);
router.put("/:id", authMiddleware, permissionMiddleware("catalogs.shipping-methods.update"), controller.update);
router.delete("/:id", authMiddleware, permissionMiddleware("catalogs.shipping-methods.delete"), controller.delete);

export default router;
