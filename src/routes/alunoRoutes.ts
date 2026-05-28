import { Router } from 'express';
import { listar, buscar, criar, atualizar, deletar, buscarPerfil, atualizarPortal } from '../controllers/alunoController';
import {
  listar as listarHistorico,
  criar as criarHistorico,
  atualizar as atualizarHistorico,
  deletar as deletarHistorico,
} from '../controllers/historicoProfissionalController';

const alunoRoutes = Router();

alunoRoutes.get('/', listar);
// RF004: rota de perfil ANTES de /:id para evitar conflito de matching
alunoRoutes.get('/:id/perfil', buscarPerfil);
alunoRoutes.get('/:id', buscar);
alunoRoutes.post('/', criar);
alunoRoutes.put('/:id/portal', atualizarPortal);
alunoRoutes.put('/:id', atualizar);
alunoRoutes.delete('/:id', deletar);


// RF003 — sub-recurso entregas
//alunoRoutes.get('/:id/entregas', listarEntregas);
//alunoRoutes.post('/:id/entregas', registrar);
//alunoRoutes.put('/:id/entregas/:id_atividade', atualizarEntrega);
//alunoRoutes.delete('/:id/entregas/:id_atividade', remover);

// historico profissional
alunoRoutes.get('/:id/historico', listarHistorico);
alunoRoutes.post('/:id/historico', criarHistorico);
alunoRoutes.put('/:id/historico/:id_hist', atualizarHistorico);
alunoRoutes.delete('/:id/historico/:id_hist', deletarHistorico);


export { alunoRoutes };
