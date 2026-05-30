import * as repo from "../repositories/mentoriaRepository";
import { CreateMentoriaData } from "../repositories/mentoriaRepository";
import { NotFoundError, BadRequestError } from "../errors/AppError";
import { findByIdIncludeInactive as findMentorById } from "../repositories/mentorRepository";
import { findByIdIncludeInactive as findAlunoById } from "../repositories/alunoRepository";

export async function listarMentorias() {
  return repo.findAll();
}

export async function buscarMentoria(id: number) {
  const mentoria = await repo.findById(id);
  if (!mentoria)
    throw new NotFoundError(`Mentoria com id ${id} não encontrada`);
  return mentoria;
}

// RN12: mentoria requer mentor ativo e aluno ativo
export async function criarMentoria(
  data: CreateMentoriaData & { id_mentor: number; id_aluno: number },
) {
  // Valida mentor ativo
  const mentor = await findMentorById(data.id_mentor);
  if (!mentor) {
    throw new NotFoundError(`Mentor com id ${data.id_mentor} não encontrado`);
  }
  if (!mentor.ativo) {
    throw new BadRequestError("Mentor inativo");
  }

  // Valida aluno ativo
  const aluno = await findAlunoById(data.id_aluno);
  if (!aluno) {
    throw new NotFoundError(`Aluno com id ${data.id_aluno} não encontrado`);
  }
  if (!aluno.ativo) {
    throw new BadRequestError("Aluno inativo");
  }

  const { id_mentor, id_aluno, ...mentoriaData } = data;
  const mentoria = await repo.create(mentoriaData);

  try {
    await repo.createRealiza({ id_mentor, id_mentoria: mentoria.id_mentoria });
    await repo.createParticipaMentoria({
      id_aluno,
      id_mentoria: mentoria.id_mentoria,
    });
  } catch (err) {
    try {
      await repo.remove(mentoria.id_mentoria);
    } catch {
      // ignore cleanup errors
    }
    throw err;
  }

  return mentoria;
}

export async function atualizarMentoria(
  id: number,
  data: Parameters<typeof repo.update>[1],
) {
  const mentoria = await repo.update(id, data);
  if (!mentoria)
    throw new NotFoundError(`Mentoria com id ${id} não encontrada`);
  return mentoria;
}

export async function deletarMentoria(id: number) {
  const removido = await repo.remove(id);
  if (!removido)
    throw new NotFoundError(`Mentoria com id ${id} não encontrada`);
}
