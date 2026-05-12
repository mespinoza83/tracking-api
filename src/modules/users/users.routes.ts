import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { permissionMiddleware } from "../../shared/middlewares/permission.middleware";
import { ro } from "zod/locales";
import { UsersController } from "./users.controller";

const router = Router();
const controller = new UsersController();

router.get('/profile', authMiddleware, permissionMiddleware('users.read'), async (req, res) => {
    return res.json({message: "Users module works!", user: req.user});
});

router.get('/', authMiddleware, permissionMiddleware('users.read'), controller.findAll);
router.get('/:id', authMiddleware, permissionMiddleware('users.read'), controller.findById);
router.post('/', authMiddleware, permissionMiddleware('users.create'), controller.create);

export default router;