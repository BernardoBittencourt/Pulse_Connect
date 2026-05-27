import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/indicadorService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const indicadores = await svc.listarIndicadores();
  res.json(indicadores);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const indicador = await svc.buscarIndicador(Number(req.params.id));
  res.json(indicador);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const indicador = await svc.criarIndicador(req.body);
  res.status(201).json(indicador);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const indicador = await svc.atualizarIndicador(Number(req.params.id), req.body);
  res.json(indicador);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarIndicador(Number(req.params.id));
  res.status(204).send();
});