import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/entregaService';

export const listar = asyncHandler(async (req: Request, res: Response) => {
  const id_aluno = Number(req.params.id);
  const entregas = await svc.listarEntregas(id_aluno);
  res.json(entregas);
});

export const registrar = asyncHandler(async (req: Request, res: Response) => {
  const id_aluno = Number(req.params.id);
  const entrega = await svc.registrarEntrega({ ...req.body, id_aluno });
  res.status(201).json(entrega);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const id_aluno = Number(req.params.id);
  const id_atividade = Number(req.params.id_atividade);
  const entrega = await svc.atualizarEntrega(id_aluno, id_atividade, req.body);
  res.json(entrega);
});

export const remover = asyncHandler(async (req: Request, res: Response) => {
  const id_aluno = Number(req.params.id);
  const id_atividade = Number(req.params.id_atividade);
  await svc.removerEntrega(id_aluno, id_atividade);
  res.status(204).send();
});
