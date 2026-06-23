import { Router } from "express";
import usersRoutes from "../modules/users/users.routes";
import authRoutes from "../modules/auth/auth.routes";
import meRoutes from "../modules/me/me.routes";
import rolesRoutes from "../modules/roles/roles.routes";
import clientsRoutes from "../modules/clients/clients.routes";
import catalogsRoutes from "../modules/catalogs/catalogs.routes";
import packagesRoutes from "../modules/packages/packages.routes";
import settingsRoutes from "../modules/settings/settings.routes";
import shippingMethodsRoutes from "../modules/shipping-methods/shipping-methods.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/me", meRoutes);
router.use("/roles", rolesRoutes);
router.use("/clients", clientsRoutes);
router.use("/catalogs", catalogsRoutes);
router.use("/catalogs/shipping-methods", shippingMethodsRoutes);
router.use("/packages", packagesRoutes);
router.use("/settings", settingsRoutes);

export default router;
