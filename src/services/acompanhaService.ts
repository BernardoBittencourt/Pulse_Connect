import * as repo from "../repositories/acompanhaRepository";
import { CreateAcompanhaData } from "../repositories/acompanhaRepository";
import { NotFoundError, BadRequestError } from "../errors/AppError";
import { findByIdIncludeInactive as findMentorById } from "../repositories/mentorRepository";
import { findById as findAlunoById } from "../repositories/alunoRepository";
import { findById as findProgramaById } from "../repositories/programaRepository";

export async function criarAcompanha(data: CreateAcompanhaData) {
  const mentor = await findMentorById(data.id_mentor);
  if (!mentor) {
    throw new NotFoundError(`Mentor com id ${data.id_mentor} nao encontrado`);
  }
  if (!mentor.ativo) {
    throw new BadRequestError("Mentor inativo");
  }

  const aluno = await findAlunoById(data.id_aluno);
  if (!aluno) {
    throw new NotFoundError(`Aluno com id ${data.id_aluno} nao encontrado`);
  }
  if (!aluno.ativo) {
    throw new BadRequestError("Aluno inativo");
  }

  const programa = await findProgramaById(data.id_programa);
  if (!programa) {
    throw new NotFoundError(
      `Programa com id ${data.id_programa} nao encontrado`,
    );
  }

  return repo.create(data);
}
