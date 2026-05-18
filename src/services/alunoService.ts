import * as repo from '../repositories/alunoRepository';
import type { Aluno } from '../models/aluno';
import { NotFoundError } from '../errors/AppError';

export async function listarAlunos(): Promise<Aluno[]> {
  return repo.findAll();
}

export async function buscarAluno(id: number): Promise<Aluno> {
  const aluno = await repo.findById(id);
  if (!aluno) {
    throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  }
  return aluno;
}

export async function criarAluno(data: Omit<Aluno, 'id_aluno'>): Promise<Aluno> {
  return repo.create(data);
}

export async function atualizarAluno(id: number, data: Partial<Omit<Aluno, 'id_aluno'>>): Promise<Aluno> {
  const aluno = await repo.update(id, data);
  if (!aluno) {
    throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  }
  return aluno;
}

export async function deletarAluno(id: number): Promise<void> {
  const removido = await repo.remove(id);
  if (!removido) {
    throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  }
}
