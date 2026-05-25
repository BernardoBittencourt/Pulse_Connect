import { Router } from 'express';
import { listar, buscar, criar, atualizar, deletar } from '../controllers/alunoController';

const alunoRoutes = Router();

alunoRoutes.get('/', listar);
alunoRoutes.get('/:id', buscar);
alunoRoutes.post('/', criar);
alunoRoutes.put('/:id', atualizar);
alunoRoutes.delete('/:id', deletar);

export { alunoRoutes };
