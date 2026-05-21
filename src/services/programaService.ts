import * as repo from '../repositories/programaRepository';
import { CreateProgramaData } from '../repositories/programaRepository';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export async function listarProgramas() {
  return repo.findAll();
}

export async function buscarPrograma(id: number) {
  const programa = await repo.findById(id);
  if (!programa) throw new NotFoundError(`Programa com id ${id} não encontrado`);
  return programa;
}

function validarPeriodo(inicio: string, fim: string) {
  if (new Date(fim) < new Date(inicio)) {
    throw new BadRequestError('A data de fim deve ser igual ou posterior à data de início');
  }
}

export async function criarPrograma(data: CreateProgramaData) {
  validarPeriodo(data.inicio, data.fim);
  return repo.create(data);
}

export async function atualizarPrograma(
  id: number,
  data: Parameters<typeof repo.update>[1]
) {
  const programaAtual = await repo.findById(id);
  if (!programaAtual) throw new NotFoundError(`Programa com id ${id} não encontrado`);

  // Validar período com valores mesclados
  const inicio = data.inicio ?? programaAtual.inicio;
  const fim = data.fim ?? programaAtual.fim;
  validarPeriodo(inicio, fim);

  const programa = await repo.update(id, data);
  if (!programa) throw new NotFoundError(`Programa com id ${id} não encontrado`);
  return programa;
}

export async function deletarPrograma(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Programa com id ${id} não encontrado`);
}
