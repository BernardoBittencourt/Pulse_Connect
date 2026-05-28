import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import * as svc from '../services/importacaoService';

export const importarAlunos = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file;

  if (!file) {
    res.status(400).json({ error: 'Nenhum arquivo enviado' });
    return;
  }

  const resultado = await svc.importarAlunos(
    file.buffer,
    file.mimetype,
    file.originalname
  );

  if (resultado.conflitos.length > 0) {
    res.status(207).json(resultado);
  } else {
    res.status(200).json({ importados: resultado.importados });
  }
});