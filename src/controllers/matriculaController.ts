import { Request, Response } from "express";
import { asyncHandler } from "../helpers/asyncHandler";
import * as svc from "../services/matriculaService";

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const matriculas = await svc.listarMatriculas();
  res.json(matriculas);
});

export const listarPorAluno = asyncHandler(
  async (req: Request, res: Response) => {
    const id_aluno = Number(req.params.id_aluno);
    const matriculas = await svc.listarPorAluno(id_aluno);
    res.json(matriculas);
  },
);

export const listarPorPrograma = asyncHandler(
  async (req: Request, res: Response) => {
    const id_programa = Number(req.params.id_programa);
    const matriculas = await svc.listarPorPrograma(id_programa);
    res.json(matriculas);
  },
);

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const id_programa = Number(req.params.id_programa);
  const id_aluno = Number(req.params.id_aluno);
  const matricula = await svc.buscarMatricula(id_programa, id_aluno);
  res.json(matricula);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const matricula = await svc.criarMatricula(req.body);
  res.status(201).json(matricula);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const id_programa = Number(req.params.id_programa);
  const id_aluno = Number(req.params.id_aluno);
  const matricula = await svc.atualizarMatricula(id_programa, id_aluno, req.body);
  res.json(matricula);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  const id_programa = Number(req.params.id_programa);
  const id_aluno = Number(req.params.id_aluno);
  await svc.deletarMatricula(id_programa, id_aluno);
  res.status(204).send();
});
