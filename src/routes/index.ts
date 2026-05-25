import { Router } from "express";
import usersRoutes from "../modules/users/users.routes";
import authRoutes from "../modules/auth/auth.routes";
import meRoutes from "../modules/me/me.routes";
import rolesRoutes from "../modules/roles/roles.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/me", meRoutes);
router.use("/roles", rolesRoutes);

export default router;
