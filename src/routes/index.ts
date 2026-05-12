import usersRoutes from '../modules/users/users.routes';
import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);

export default router;