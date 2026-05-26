import { Request, Response } from "express";
import { asyncHandler } from "../helpers/asyncHandler";
import * as svc from "../services/acompanhaService";

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const acompanhamento = await svc.criarAcompanhamento(req.body);
  res.status(201).json(acompanhamento);
});
