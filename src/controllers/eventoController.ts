import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/eventoService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const eventos = await svc.listarEventos();
  res.json(eventos);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const evento = await svc.buscarEvento(Number(req.params.id));
  res.json(evento);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const evento = await svc.criarEvento(req.body);
  res.status(201).json(evento);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const evento = await svc.atualizarEvento(Number(req.params.id), req.body);
  res.json(evento);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarEvento(Number(req.params.id));
  res.status(204).send();
});
