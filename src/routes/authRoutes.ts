import { Router } from 'express';
import { login, me } from '../controllers/authController';
import { autenticar } from '../middlewares/authMiddleware';

const authRoutes = Router();

authRoutes.post('/login', login);
authRoutes.get('/me', autenticar, me);

export { authRoutes };
