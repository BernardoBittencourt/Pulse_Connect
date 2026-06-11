import { Router } from 'express';
import { login, me } from '../controllers/authController';
import { autenticar } from '../middlewares/authMiddleware';

export const authRoutes = Router();

// POST /auth/login  — autentica e retorna JWT
authRoutes.post('/login', login);

// GET  /auth/me     — valida token e retorna dados do usuário logado
authRoutes.get('/me', autenticar, me);
