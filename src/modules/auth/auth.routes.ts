import { Router } from 'express';
import { AuthController } from './auth.controller';
import { ro } from 'zod/locales';

const router = Router();
const controller = new AuthController();

router.post('/login', controller.login);
router.post('/refresh', controller.refresh);

export default router;