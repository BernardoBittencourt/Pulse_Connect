import { Router } from 'express';
import { listar } from '../controllers/oportunidadeController';

const oportunidadeRoutes = Router();

oportunidadeRoutes.get('/', listar);

export { oportunidadeRoutes };
