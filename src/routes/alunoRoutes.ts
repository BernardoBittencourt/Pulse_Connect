import { Router } from 'express';
import { listar, buscar, buscarPerfil, criar, atualizar, deletar, atualizarPortal } from '../controllers/alunoController';

const alunoRoutes = Router();

alunoRoutes.get('/', listar);
// RF004: rota de perfil ANTES de /:id para evitar conflito de matching
alunoRoutes.get('/:id/perfil', buscarPerfil);
alunoRoutes.get('/:id', buscar);
alunoRoutes.post('/', criar);
alunoRoutes.put('/:id/portal', atualizarPortal);
alunoRoutes.put('/:id', atualizar);
alunoRoutes.delete('/:id', deletar);

export { alunoRoutes };
