import { Router } from 'express';
import { listar, buscar, criar, atualizar, deletar } from '../controllers/mentoriaController';

const mentoriaRoutes = Router();

mentoriaRoutes.get('/', listar);
mentoriaRoutes.get('/:id', buscar);
mentoriaRoutes.post('/', criar);
mentoriaRoutes.put('/:id', atualizar);
mentoriaRoutes.delete('/:id', deletar);

export { mentoriaRoutes };
