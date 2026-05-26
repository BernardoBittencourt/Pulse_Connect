import * as repo from "../repositories/mentorRepository";
import * as acompanhaRepo from "../repositories/acompanhaRepository";
import { CreateMentorData } from "../repositories/mentorRepository";
import { NotFoundError } from "../errors/AppError";

export async function listarMentores() {
  return repo.findAll();
}

export async function buscarMentor(id: number) {
  const mentor = await repo.findById(id);
  if (!mentor) throw new NotFoundError(`Mentor com id ${id} não encontrado`);
  return mentor;
}

// RN15: mentor so visualiza seus mentorandos; RN16: somente leitura
export async function listarMentorandos(id: number) {
  const mentor = await repo.findById(id);
  if (!mentor) throw new NotFoundError(`Mentor com id ${id} não encontrado`);
  return acompanhaRepo.findMentorandosByMentor(id);
}

export async function criarMentor(data: CreateMentorData) {
  return repo.create(data);
}

export async function atualizarMentor(
  id: number,
  data: Parameters<typeof repo.update>[1],
) {
  const mentor = await repo.findById(id);
  if (!mentor) throw new NotFoundError(`Mentor com id ${id} não encontrado`);
  const atualizado = await repo.update(id, data);
  if (!atualizado)
    throw new NotFoundError(`Mentor com id ${id} não encontrado`);
  return atualizado;
}

// RN13: inativação lógica
export async function inativarMentor(id: number) {
  const mentor = await repo.findByIdIncludeInactive(id);
  if (!mentor) throw new NotFoundError(`Mentor com id ${id} não encontrado`);
  const inativado = await repo.inactivate(id);
  if (!inativado) throw new NotFoundError(`Mentor com id ${id} não encontrado`);
}
