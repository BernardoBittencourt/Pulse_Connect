import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import { BadRequestError } from '../errors/AppError';
import * as svc from '../services/authService';
import { AuthRequest } from '../middlewares/authMiddleware';

/** POST /auth/login — autentica o usuário e retorna um JWT. */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, senha } = req.body as { email?: string; senha?: string };

  if (!email || !senha) {
    throw new BadRequestError('E-mail e senha são obrigatórios');
  }

  const { token, usuario } = await svc.login(email, senha);

  res.json({ token, usuario });
});

/**
 * GET /auth/me — retorna os dados públicos do usuário autenticado.
 * O middleware autenticar() já validou o token e preencheu req.usuario.
 */
export const me = asyncHandler(async (req: Request, res: Response) => {
  const { usuario } = req as AuthRequest;
  res.json({ usuario });
});
