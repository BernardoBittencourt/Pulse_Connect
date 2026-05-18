import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/alunoService';

export const listar = asyncHandler(async (_req, res) => {
  const alunos = await svc.listarAlunos();
  res.json(alunos);
});

export const buscar = asyncHandler(async (req, res) => {
  const aluno = await svc.buscarAluno(Number(req.params.id));
  res.json(aluno);
});

export const criar = asyncHandler(async (req, res) => {
  const aluno = await svc.criarAluno(req.body);
  res.status(201).json(aluno);
});

export const atualizar = asyncHandler(async (req, res) => {
  const aluno = await svc.atualizarAluno(Number(req.params.id), req.body);
  res.json(aluno);
});

export const deletar = asyncHandler(async (req, res) => {
  await svc.deletarAluno(Number(req.params.id));
  res.status(204).send();
});
