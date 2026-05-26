import { Request, Response } from "express";
import { asyncHandler } from "../helpers/asyncHandler";
import * as svc from "../services/acompanhaService";

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const vinculo = await svc.criarAcompanha(req.body);
  res.status(201).json(vinculo);
});
