import { Request, Response } from "express";
import { asyncHandler } from "../helpers/asyncHandler";
import * as svc from "../services/participaEventoService";

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const participacoes = await svc.listarParticipacoes();
  res.json(participacoes);
});

export const listarPorEvento = asyncHandler(
  async (req: Request, res: Response) => {
    const id_evento = Number(req.params.id_evento);
    const participacoes = await svc.listarPorEvento(id_evento);
    res.json(participacoes);
  },
);

export const listarPorAluno = asyncHandler(
  async (req: Request, res: Response) => {
    const id_aluno = Number(req.params.id_aluno);
    const participacoes = await svc.listarPorAluno(id_aluno);
    res.json(participacoes);
  },
);

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const id_evento = Number(req.params.id_evento);
  const id_aluno = Number(req.params.id_aluno);
  const participacao = await svc.buscarParticipacao(id_evento, id_aluno);
  res.json(participacao);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const participacao = await svc.registrarParticipacao(req.body);
  res.status(201).json(participacao);
});

// RF002 — atualiza o campo presença
export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const id_evento = Number(req.params.id_evento);
  const id_aluno = Number(req.params.id_aluno);
  const { presenca } = req.body;
  const participacao = await svc.atualizarPresenca(id_evento, id_aluno, presenca);
  res.json(participacao);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  const id_evento = Number(req.params.id_evento);
  const id_aluno = Number(req.params.id_aluno);
  await svc.removerParticipacao(id_evento, id_aluno);
  res.status(204).send();
});
