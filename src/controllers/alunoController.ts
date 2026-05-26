import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/alunoService';
import { AlunoFiltros } from '../repositories/alunoRepository';

export const listar = asyncHandler(async (req: Request, res: Response) => {
  const { nome, cpf, email, ativo } = req.query;

  const filtros: AlunoFiltros = {
    nome: nome as string | undefined,
    cpf: cpf as string | undefined,
    email: email as string | undefined,
    ativo: ativo !== undefined ? ativo === 'true' : undefined,
  };

  const alunos = await svc.listarAlunos(filtros);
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
