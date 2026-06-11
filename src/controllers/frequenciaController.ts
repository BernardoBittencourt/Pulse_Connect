import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import { BadRequestError } from '../errors/AppError';
import * as svc from '../services/frequenciaService';

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const id_aluno = Number(req.query.id_aluno);
  if (isNaN(id_aluno) || id_aluno <= 0) {
    throw new BadRequestError('Parâmetro id_aluno inválido ou ausente');
  }
  const registros = await svc.buscarFrequencia(id_aluno);
  res.json(registros);
});

export const salvar = asyncHandler(async (req: Request, res: Response) => {
  const { id_aluno, registros } = req.body;
  if (!id_aluno || isNaN(Number(id_aluno))) {
    throw new BadRequestError('Campo id_aluno inválido ou ausente');
  }
  await svc.salvarFrequencia(Number(id_aluno), registros);
  res.status(204).send();
});
