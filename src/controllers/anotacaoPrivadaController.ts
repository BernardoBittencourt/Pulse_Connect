import { Request, Response } from "express";
import { asyncHandler } from "../helpers/asyncHandler";
import * as svc from "../services/anotacaoPrivadaService";

// RN13: coordenador vê todas as anotações de um aluno
export const listarPorAluno = asyncHandler(
  async (req: Request, res: Response) => {
    const id_aluno = Number(req.params.id_aluno);
    const anotacoes = await svc.listarPorAluno(id_aluno);
    res.json(anotacoes);
  },
);

// RN13: mentor vê apenas suas próprias anotações sobre um aluno
export const listarPorAlunoEMentor = asyncHandler(
  async (req: Request, res: Response) => {
    const id_aluno = Number(req.params.id_aluno);
    const id_mentor = Number(req.params.id_mentor);
    const anotacoes = await svc.listarPorAlunoEMentor(id_aluno, id_mentor);
    res.json(anotacoes);
  },
);

// Mentor lista todas as suas anotações
export const listarPorMentor = asyncHandler(
  async (req: Request, res: Response) => {
    const id_mentor = Number(req.params.id_mentor);
    const anotacoes = await svc.listarPorMentor(id_mentor);
    res.json(anotacoes);
  },
);

// RF012 — mentor registra observação qualitativa
export const criar = asyncHandler(async (req: Request, res: Response) => {
  const anotacao = await svc.criarAnotacao(req.body);
  res.status(201).json(anotacao);
});

// RN13: somente mentor autor ou coordenador remove
// data_registro deve ser passada como query param: ?data=<ISO string>
export const deletar = asyncHandler(async (req: Request, res: Response) => {
  const id_mentor = Number(req.params.id_mentor);
  const id_aluno = Number(req.params.id_aluno);
  const data_registro = req.query.data as string;
  await svc.deletarAnotacao(id_mentor, id_aluno, data_registro);
  res.status(204).send();
});
