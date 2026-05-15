import { Router } from "express";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import { permissionMiddleware } from "../../shared/middlewares/permission.middleware";
import { UsersController } from "./users.controller";

const router = Router();
const controller = new UsersController();


router.get('/profile', authMiddleware, permissionMiddleware('users.read'), async (req, res) => {
    return res.json({message: "Users module works!", user: req.user});
});

router.get('/', authMiddleware, permissionMiddleware('users.read'), controller.findAll);
router.get('/:id', authMiddleware, permissionMiddleware('users.read'), controller.findById);
/* create */
router.post('/', authMiddleware, permissionMiddleware('users.create'), controller.create);
/* update */
router.put('/:id', authMiddleware, permissionMiddleware('users.update'), controller.update);

/* delete */
router.delete('/:id', authMiddleware, permissionMiddleware('users.delete'), controller.delete);

export default router;