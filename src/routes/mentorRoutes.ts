import { Router } from 'express';
import * as ctrl from '../controllers/mentorController';

export const mentorRoutes = Router();

mentorRoutes.get('/', ctrl.listar);        // lista apenas mentores ativos
mentorRoutes.get('/:id', ctrl.buscar);     // 404 se inativo ou inexistente
mentorRoutes.post('/', ctrl.criar);
mentorRoutes.put('/:id', ctrl.atualizar);
mentorRoutes.delete('/:id', ctrl.inativar); // inativação lógica (RN13), não exclusão
