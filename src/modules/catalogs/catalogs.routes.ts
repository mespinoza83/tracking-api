import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { permissionMiddleware } from "../../shared/middlewares/permission.middleware";
import { CatalogsController } from "./catalogs.controller";

const router = Router();
const productStatusesController = new CatalogsController("product-statuses");
const productTypesController = new CatalogsController("product-types");

router.get(
    "/product-statuses",
    authMiddleware,
    permissionMiddleware("catalogs.product-statuses.read"),
    productStatusesController.findAll
);
router.get(
    "/product-statuses/:id",
    authMiddleware,
    permissionMiddleware("catalogs.product-statuses.read"),
    productStatusesController.findById
);
router.post(
    "/product-statuses",
    authMiddleware,
    permissionMiddleware("catalogs.product-statuses.create"),
    productStatusesController.create
);
router.put(
    "/product-statuses/:id",
    authMiddleware,
    permissionMiddleware("catalogs.product-statuses.update"),
    productStatusesController.update
);
router.delete(
    "/product-statuses/:id",
    authMiddleware,
    permissionMiddleware("catalogs.product-statuses.delete"),
    productStatusesController.delete
);

router.get(
    "/product-types",
    authMiddleware,
    permissionMiddleware("catalogs.product-types.read"),
    productTypesController.findAll
);
router.get(
    "/product-types/:id",
    authMiddleware,
    permissionMiddleware("catalogs.product-types.read"),
    productTypesController.findById
);
router.post(
    "/product-types",
    authMiddleware,
    permissionMiddleware("catalogs.product-types.create"),
    productTypesController.create
);
router.put(
    "/product-types/:id",
    authMiddleware,
    permissionMiddleware("catalogs.product-types.update"),
    productTypesController.update
);
router.delete(
    "/product-types/:id",
    authMiddleware,
    permissionMiddleware("catalogs.product-types.delete"),
    productTypesController.delete
);

export default router;
