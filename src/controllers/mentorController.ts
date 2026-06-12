import { Request, Response } from "express";
import { asyncHandler } from "../helpers/asyncHandler";
import * as svc from "../services/mentorService";

// retorna apenas mentores ativos; inativos são filtrados no repositório
export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const mentores = await svc.listarMentores();
  res.json(mentores);
});

// lança NotFoundError se mentor não existir ou estiver inativo
export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const mentor = await svc.buscarMentor(Number(req.params.id));
  res.json(mentor);
});

export const listarMentorandos = asyncHandler(
  async (req: Request, res: Response) => {
    const mentorandos = await svc.listarMentorandos(Number(req.params.id));
    res.json(mentorandos);
  },
);

export const listarMentorias = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const mes = req.query.mes as string | undefined;
    const mentorias = await svc.listarMentoriasByMentor(id, mes);
    res.json(mentorias);
  },
);

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const mentor = await svc.criarMentor(req.body);
  res.status(201).json(mentor);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const mentor = await svc.atualizarMentor(Number(req.params.id), req.body);
  res.json(mentor);
});

// DELETE dispara inativação lógica (RN13), não exclusão física
export const inativar = asyncHandler(async (req: Request, res: Response) => {
  await svc.inativarMentor(Number(req.params.id));
  res.status(204).send();
});
