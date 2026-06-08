import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import { NotFoundError } from '../errors/AppError';
import * as alunoRepo from '../repositories/alunoRepository';
import * as repo from '../repositories/historicoProfissionalRepository';

async function resolveAlunoAtivo(id: number) {
  const aluno = await alunoRepo.findById(id);
  if (!aluno || !aluno.ativo) {
    throw new NotFoundError(`Aluno com id ${id} não encontrado ou inativo`);
  }
  return aluno;
}

export const listar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await resolveAlunoAtivo(Number(req.params.id));
  const historico = await repo.findAllByAluno(aluno.id_usuario);
  res.json(historico);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await resolveAlunoAtivo(Number(req.params.id));
  const { cargo, empresa, data_inicio, data_fim } = req.body;
  const registro = await repo.create({
    cargo,
    empresa,
    data_inicio,
    data_fim: data_fim ?? null,
    id_aluno: aluno.id_usuario,
  });
  res.status(201).json(registro);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await resolveAlunoAtivo(Number(req.params.id));
  const idHist = Number(req.params.id_hist);
  const { cargo, empresa, data_inicio, data_fim } = req.body;
  const payload: repo.UpdateHistoricoData = {};
  if (cargo !== undefined) payload.cargo = cargo;
  if (empresa !== undefined) payload.empresa = empresa;
  if (data_inicio !== undefined) payload.data_inicio = data_inicio;
  if (data_fim !== undefined) payload.data_fim = data_fim;
  const atualizado = await repo.update(idHist, aluno.id_usuario, payload); // id_usuario = id_aluno (PK compartilhada)
  if (!atualizado) throw new NotFoundError(`Histórico com id ${idHist} não encontrado`);
  res.json(atualizado);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await resolveAlunoAtivo(Number(req.params.id));
  const idHist = Number(req.params.id_hist);
  const removido = await repo.remove(idHist, aluno.id_usuario);
  if (!removido) throw new NotFoundError(`Histórico com id ${idHist} não encontrado`);
  res.status(204).send();
});
