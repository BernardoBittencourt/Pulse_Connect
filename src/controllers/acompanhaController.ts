import { Request, Response } from "express";
import { asyncHandler } from "../helpers/asyncHandler";
import * as svc from "../services/acompanhaService";

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const vinculo = await svc.criarAcompanha(req.body);
  res.status(201).json(vinculo);
});

export const remover = asyncHandler(async (req: Request, res: Response) => {
  const idMentor = Number(req.params.id_mentor);
  const idAluno = Number(req.params.id_aluno);
  const idPrograma = Number(req.params.id_programa);
  await svc.removerAcompanha(idMentor, idAluno, idPrograma);
  res.status(204).send();
});

export const listarPorAluno = asyncHandler(
  async (req: Request, res: Response) => {
    const idAluno = Number(req.params.id_aluno);
    const vinculos = await svc.listarPorAluno(idAluno);
    res.json(vinculos);
  },
);
