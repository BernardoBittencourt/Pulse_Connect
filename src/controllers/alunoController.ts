import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import { BadRequestError } from '../errors/AppError';
import * as svc from '../services/alunoService';

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const alunos = await svc.listarAlunos();
  res.json(alunos);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await svc.buscarAluno(Number(req.params.id));
  res.json(aluno);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await svc.criarAluno(req.body);
  res.status(201).json(aluno);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await svc.atualizarAluno(Number(req.params.id), req.body);
  res.json(aluno);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarAluno(Number(req.params.id));
  res.status(204).send();
});

export const atualizarPortal = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) throw new BadRequestError('ID inválido');

  // extrai apenas os campos permitidos para evitar sobrescrita de campos não autorizados
  const { nome, email, senha, cpf } = req.body as svc.UpdatePortalData;
  const usuario = await svc.atualizarPortalAluno(id, { nome, email, senha, cpf });

  // remove a senha do retorno — campo sensível nunca é exposto na resposta
  const { senha: _omit, ...dadosPublicos } = usuario;
  res.json(dadosPublicos);
});
