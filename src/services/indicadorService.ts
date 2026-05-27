import * as indicadorRepo from '../repositories/indicadorRepository';
import * as programaRepo from '../repositories/programaRepository';
import { CreateIndicadorData } from '../repositories/indicadorRepository';
import { BadRequestError, NotFoundError } from '../errors/AppError';

export async function listarIndicadores() {
  return indicadorRepo.findAll();
}

export async function buscarIndicador(id: number) {
  const indicador = await indicadorRepo.findById(id);

  if (!indicador) {
    throw new NotFoundError(`Indicador com id ${id} não encontrado`);
  }

  return indicador;
}

export async function criarIndicador(data: CreateIndicadorData) {
  const programa = await programaRepo.findById(data.id_programa);

  if (!programa) {
    throw new BadRequestError('Programa informado não existe');
  }

  return indicadorRepo.create(data);
}

export async function atualizarIndicador(
  id: number,
  data: Parameters<typeof indicadorRepo.update>[1]
) {
  const indicadorAtual = await indicadorRepo.findById(id);

  if (!indicadorAtual) {
    throw new NotFoundError(`Indicador com id ${id} não encontrado`);
  }

  if (data.id_programa !== undefined) {
    const programa = await programaRepo.findById(data.id_programa);

    if (!programa) {
      throw new BadRequestError('Programa informado não existe');
    }
  }

  const indicador = await indicadorRepo.update(id, data);

  if (!indicador) {
    throw new NotFoundError(`Indicador com id ${id} não encontrado`);
  }

  return indicador;
}

export async function deletarIndicador(id: number) {
  const removido = await indicadorRepo.remove(id);

  if (!removido) {
    throw new NotFoundError(`Indicador com id ${id} não encontrado`);
  }
}