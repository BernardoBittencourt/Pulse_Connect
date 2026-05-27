import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/dashboardService';

export const getDashboard = asyncHandler(async (_req: Request, res: Response) => {
  const dados = await svc.getDashboard();
  res.json(dados);
});
