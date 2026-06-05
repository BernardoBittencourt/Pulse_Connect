import { Request, Response } from "express";
import { asyncHandler } from "../helpers/asyncHandler";
import * as svc from "../services/gerenciaService";

export const listar = asyncHandler(async (_req: Request, res: Response) => {
  const gerencias = await svc.listarGerencias();
  res.json(gerencias);
});

export const listarPorPrograma = asyncHandler(
  async (req: Request, res: Response) => {
    const id_programa = Number(req.params.id_programa);
    const gerencias = await svc.listarPorPrograma(id_programa);
    res.json(gerencias);
  },
);

export const listarPorCoordenador = asyncHandler(
  async (req: Request, res: Response) => {
    const id_coordenador = Number(req.params.id_coordenador);
    const gerencias = await svc.listarPorCoordenador(id_coordenador);
    res.json(gerencias);
  },
);

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const gerencia = await svc.criarGerencia(req.body);
  res.status(201).json(gerencia);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  const id_coordenador = Number(req.params.id_coordenador);
  const id_programa = Number(req.params.id_programa);
  await svc.deletarGerencia(id_coordenador, id_programa);
  res.status(204).send();
});
