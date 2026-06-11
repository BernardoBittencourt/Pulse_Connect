import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/oportunidadeService';

export const listar = asyncHandler(async (req: Request, res: Response) => {
  const { tipo, busca } = req.query as Record<string, string | undefined>;
  const oportunidades = await svc.listarOportunidades({ tipo, busca });
  res.json(oportunidades);
});
