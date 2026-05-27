import { Router } from 'express';
import { listar, buscar, criar, atualizar, deletar } from '../controllers/alunoController';
import {
  listar as listarHistorico,
  criar as criarHistorico,
  atualizar as atualizarHistorico,
  deletar as deletarHistorico,
} from '../controllers/historicoProfissionalController';

const alunoRoutes = Router();

alunoRoutes.get('/', listar);
alunoRoutes.get('/:id', buscar);
alunoRoutes.post('/', criar);
alunoRoutes.put('/:id/portal', atualizarPortal);
alunoRoutes.put('/:id', atualizar);
alunoRoutes.delete('/:id', deletar);

// historico profissional
alunoRoutes.get('/:id/historico', listarHistorico);
alunoRoutes.post('/:id/historico', criarHistorico);
alunoRoutes.put('/:id/historico/:id_hist', atualizarHistorico);
alunoRoutes.delete('/:id/historico/:id_hist', deletarHistorico);

export { alunoRoutes };
