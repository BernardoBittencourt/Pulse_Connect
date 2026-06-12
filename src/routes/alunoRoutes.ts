import { Router, Request, Response, NextFunction } from 'express';
import { listar, buscar, criar, atualizar, deletar, buscarPerfil, buscarPortal, atualizarPortal, buscarConquistas, loginPorEmail } from '../controllers/alunoController';
import {
  listar as listarHistorico,
  criar as criarHistorico,
  atualizar as atualizarHistorico,
  deletar as deletarHistorico,
} from '../controllers/historicoProfissionalController';
import {
  listar as listarEntregas,
  registrar,
  atualizar as atualizarEntrega,
  remover as removerEntrega,
} from '../controllers/entregaController';
import { autenticar, AuthRequest } from '../middlewares/authMiddleware';
import { BadRequestError, UnauthorizedError } from '../errors/AppError';

const alunoRoutes = Router();

function validateId(req: Request, _res: Response, next: NextFunction): void {
  if (isNaN(Number(req.params.id))) {
    next(new BadRequestError('ID inválido'));
    return;
  }
  next();
}

// Garante que o aluno autenticado só acessa os próprios dados (RN07)
function verificarProprioAluno(req: AuthRequest, _res: Response, next: NextFunction): void {
  const idParam = Number(req.params.id);
  if (!req.usuario || req.usuario.id_usuario !== idParam) {
    next(new UnauthorizedError('Acesso não autorizado'));
    return;
  }
  next();
}

alunoRoutes.get('/', listar);
// /login ANTES de /:id para evitar conflito de matching
alunoRoutes.get('/login', loginPorEmail);
// RF004/RF005: rotas com sub-path ANTES de /:id para evitar conflito de matching
alunoRoutes.get('/:id/perfil', buscarPerfil);
// RF005 - Portal do Aluno: exige JWT válido e restringe ao próprio aluno (RN07, RN09)
alunoRoutes.get('/:id/portal', validateId, autenticar, verificarProprioAluno, buscarPortal);
alunoRoutes.get('/:id/conquistas', buscarConquistas);
alunoRoutes.get('/:id', buscar);
alunoRoutes.post('/', criar);
alunoRoutes.put('/:id/portal', validateId, autenticar, verificarProprioAluno, atualizarPortal);
alunoRoutes.put('/:id', atualizar);
alunoRoutes.delete('/:id', deletar);

// RF003 - sub-recurso entregas
alunoRoutes.get('/:id/entregas', listarEntregas);
alunoRoutes.post('/:id/entregas', registrar);
alunoRoutes.put('/:id/entregas/:id_atividade', atualizarEntrega);
alunoRoutes.delete('/:id/entregas/:id_atividade', removerEntrega);

// historico profissional
alunoRoutes.get('/:id/historico', listarHistorico);
alunoRoutes.post('/:id/historico', criarHistorico);
alunoRoutes.put('/:id/historico/:id_hist', atualizarHistorico);
alunoRoutes.delete('/:id/historico/:id_hist', deletarHistorico);

export { alunoRoutes };
