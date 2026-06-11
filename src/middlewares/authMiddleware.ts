import { Request, Response, NextFunction } from 'express';
import { verificarToken, AuthPayload } from '../services/authService';
import { UnauthorizedError } from '../errors/AppError';

export interface AuthRequest extends Request {
  usuario?: AuthPayload;
}

/**
 * Middleware que verifica o JWT no header Authorization.
 * Anexa os dados do usuário em req.usuario para uso nos controllers.
 *
 * Uso: router.get('/rota-protegida', autenticar, controller)
 */
export function autenticar(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Token de autenticação não fornecido'));
  }

  try {
    const token = authHeader.split(' ')[1];
    req.usuario = verificarToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Middleware factory que restringe o acesso a perfis específicos.
 * Deve ser usado após autenticar().
 *
 * Uso: router.get('/aluno-area', autenticar, autorizar('aluno', 'exaluno'), controller)
 */
export function autorizar(...perfis: AuthPayload['perfil'][]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.usuario || !perfis.includes(req.usuario.perfil)) {
      return next(new UnauthorizedError('Acesso não autorizado para este perfil'));
    }
    next();
  };
}
