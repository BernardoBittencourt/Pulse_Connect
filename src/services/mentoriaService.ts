import * as repo from '../repositories/mentoriaRepository';
import { CreateMentoriaData } from '../repositories/mentoriaRepository';
import { NotFoundError, BadRequestError } from '../errors/AppError';
import { findById as findMentorAtivo } from '../repositories/mentorRepository';
import { findById as findAlunoById } from '../repositories/alunoRepository';

export async function listarMentorias() {
  return repo.findAll();
}

export async function buscarMentoria(id: number) {
  const mentoria = await repo.findById(id);
  if (!mentoria) throw new NotFoundError(`Mentoria com id ${id} não encontrada`);
  return mentoria;
}

// RN12: mentoria requer mentor ativo e aluno ativo
export async function criarMentoria(
  data: CreateMentoriaData & { id_mentor: number; id_aluno: number }
) {
  // findMentorAtivo retorna null se disponibilidade == 'inativo'
  const mentor = await findMentorAtivo(data.id_mentor);
  if (!mentor) {
    throw new BadRequestError('Mentor inativo ou não encontrado');
  }

  // findAlunoById retorna null se ativo == false
  const aluno = await findAlunoById(data.id_aluno);
  if (!aluno) {
    throw new NotFoundError('Aluno não encontrado ou inativo');
  }

  // remove campos de relação antes de persistir: tabela mentoria não armazena id_mentor/id_aluno diretamente
  const { id_mentor: _mentor, id_aluno: _aluno, ...mentoriaData } = data;
  return repo.create(mentoriaData);
}

export async function atualizarMentoria(
  id: number,
  data: Parameters<typeof repo.update>[1]
) {
  const mentoria = await repo.update(id, data);
  if (!mentoria) throw new NotFoundError(`Mentoria com id ${id} não encontrada`);
  return mentoria;
}

export async function deletarMentoria(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Mentoria com id ${id} não encontrada`);
}
