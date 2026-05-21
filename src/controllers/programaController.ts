import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/programaService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const programas = await svc.listarProgramas();
  res.json(programas);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const programa = await svc.buscarPrograma(Number(req.params.id));
  res.json(programa);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const programa = await svc.criarPrograma(req.body);
  res.status(201).json(programa);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const programa = await svc.atualizarPrograma(Number(req.params.id), req.body);
  res.json(programa);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarPrograma(Number(req.params.id));
  res.status(204).send();
});
