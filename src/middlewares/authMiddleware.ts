import { Request, Response, NextFunction } from 'express';
import { verificarToken, AuthPayload } from '../services/authService';
import { UnauthorizedError } from '../errors/AppError';

export interface AuthRequest extends Request {
  usuario?: AuthPayload;
}

export function autenticar(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Token de autenticação não fornecido'));
  }
  const token = header.slice(7);
  try {
    req.usuario = verificarToken(token);
    next();
  } catch {
    next(new UnauthorizedError('Token inválido ou expirado'));
  }
}
