import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/mentoriaService';

export const listar = asyncHandler(async (req: Request, res: Response) => {
  const idAluno = req.query.id_aluno ? Number(req.query.id_aluno) : undefined;
  if (idAluno) {
    const mentorias = await svc.listarMentoriasDoAluno(idAluno);
    res.json(mentorias);
  } else {
    const mentorias = await svc.listarMentorias();
    res.json(mentorias);
  }
});

// lança NotFoundError se mentoria não existir
export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const mentoria = await svc.buscarMentoria(Number(req.params.id));
  res.json(mentoria);
});

// valida mentor ativo e aluno ativo antes de criar (RN12)
export const criar = asyncHandler(async (req: Request, res: Response) => {
  const mentoria = await svc.criarMentoria(req.body);
  res.status(201).json(mentoria);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const mentoria = await svc.atualizarMentoria(Number(req.params.id), req.body);
  res.json(mentoria);
});

// DELETE realiza exclusão física; mentoria não usa inativação lógica
export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarMentoria(Number(req.params.id));
  res.status(204).send();
});
