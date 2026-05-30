import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/atividadeService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const atividades = await svc.listarAtividades();
  res.json(atividades);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const atividade = await svc.buscarAtividade(Number(req.params.id));
  res.json(atividade);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const atividade = await svc.criarAtividade(req.body);
  res.status(201).json(atividade);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const atividade = await svc.atualizarAtividade(Number(req.params.id), req.body);
  res.json(atividade);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarAtividade(Number(req.params.id));
  res.status(204).send();
});
