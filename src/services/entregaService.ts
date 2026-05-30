import * as repo from '../repositories/entregaRepository';
import { CreateEntregaData } from '../repositories/entregaRepository';
import { findById as findAlunoById } from '../repositories/alunoRepository';
import { BadRequestError, NotFoundError } from '../errors/AppError';

async function validarAluno(id_aluno: number) {
  const aluno = await findAlunoById(id_aluno);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id_aluno} não encontrado`);
  return aluno;
}

// RN04: data_realizacao não pode ser futura
function validarDataRealizacao(data_realizacao: string) {
  const dataEntrega = new Date(data_realizacao);
  const hoje = new Date();
  // zera a hora para comparar apenas a data
  hoje.setHours(23, 59, 59, 999);
  if (dataEntrega > hoje) {
    throw new BadRequestError(
      'A data de realização não pode ser futura (RN04)'
    );
  }
}

export async function listarEntregas(id_aluno: number) {
  await validarAluno(id_aluno);
  return repo.findAllByAluno(id_aluno);
}

export async function registrarEntrega(data: CreateEntregaData) {
  await validarAluno(data.id_aluno);
  validarDataRealizacao(data.data_realizacao);
  return repo.create(data);
}

export async function atualizarEntrega(
  id_aluno: number,
  id_atividade: number,
  data: Parameters<typeof repo.update>[2]
) {
  await validarAluno(id_aluno);

  if (data.data_realizacao !== undefined) {
    validarDataRealizacao(data.data_realizacao);
  }

  const entrega = await repo.update(id_aluno, id_atividade, data);
  if (!entrega) {
    throw new NotFoundError(
      `Entrega do aluno ${id_aluno} para atividade ${id_atividade} não encontrada`
    );
  }
  return entrega;
}

export async function removerEntrega(id_aluno: number, id_atividade: number) {
  await validarAluno(id_aluno);
  const removida = await repo.remove(id_aluno, id_atividade);
  if (!removida) {
    throw new NotFoundError(
      `Entrega do aluno ${id_aluno} para atividade ${id_atividade} não encontrada`
    );
  }
}
