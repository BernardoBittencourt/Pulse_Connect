import * as repo from '../repositories/eventoRepository';
import { CreateEventoData } from '../repositories/eventoRepository';
import { NotFoundError } from '../errors/AppError';

export async function listarEventos() {
  return repo.findAll();
}

export async function buscarEvento(id: number) {
  const evento = await repo.findById(id);
  if (!evento) throw new NotFoundError(`Evento com id ${id} não encontrado`);
  return evento;
}

export async function criarEvento(data: CreateEventoData) {
  return repo.create(data);
}

export async function atualizarEvento(id: number, data: Parameters<typeof repo.update>[1]) {
  const evento = await repo.update(id, data);
  if (!evento) throw new NotFoundError(`Evento com id ${id} não encontrado`);
  return evento;
}

export async function deletarEvento(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Evento com id ${id} não encontrado`);
}
