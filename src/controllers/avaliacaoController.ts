import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/avaliacaoService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const avaliacoes = await svc.listarAvaliacoes();
  res.json(avaliacoes);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const avaliacao = await svc.buscarAvaliacao(Number(req.params.id));
  res.json(avaliacao);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const avaliacao = await svc.criarAvaliacao(req.body);
  res.status(201).json(avaliacao);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const avaliacao = await svc.atualizarAvaliacao(Number(req.params.id), req.body);
  res.json(avaliacao);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarAvaliacao(Number(req.params.id));
  res.status(204).send();
});