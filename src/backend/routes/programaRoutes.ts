import { Router } from 'express';
import * as ctrl from '../controllers/programaController';
import { listarAulas, criarAula } from '../controllers/programaController';

export const programaRoutes = Router();

programaRoutes.get('/', ctrl.listar);
programaRoutes.get('/:id', ctrl.buscar);
programaRoutes.get('/:id/aulas', listarAulas);
programaRoutes.post('/:id/aulas', criarAula);
programaRoutes.post('/', ctrl.criar);
programaRoutes.put('/:id', ctrl.atualizar);
programaRoutes.delete('/:id', ctrl.deletar);
