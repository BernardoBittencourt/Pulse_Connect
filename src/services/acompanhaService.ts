import * as repo from "../repositories/acompanhaRepository";
import { CreateAcompanhaData } from "../repositories/acompanhaRepository";
import { BadRequestError, NotFoundError } from "../errors/AppError";
import { findByIdIncludeInactive as findMentorById } from "../repositories/mentorRepository";
import { findById as findAlunoById } from "../repositories/alunoRepository";

export async function criarAcompanhamento(data: CreateAcompanhaData) {
  const mentor = await findMentorById(data.id_mentor);
  if (!mentor) {
    throw new NotFoundError("Mentor nao encontrado");
  }
  if (mentor.disponibilidade === "inativo") {
    throw new BadRequestError("Mentor inativo");
  }

  const aluno = await findAlunoById(data.id_aluno);
  if (!aluno) {
    throw new NotFoundError("Aluno nao encontrado");
  }
  if (!aluno.ativo) {
    throw new BadRequestError("Aluno inativo");
  }

  return repo.create(data);
}
