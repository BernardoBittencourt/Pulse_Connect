import * as repo from '../repositories/alunoRepository';
import { CreateAlunoData } from '../repositories/alunoRepository';
import { NotFoundError } from '../errors/AppError';

export async function listarAlunos() {
  return repo.findAll();
}

export async function buscarAluno(id: number) {
  const aluno = await repo.findById(id);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return aluno;
}

export async function criarAluno(data: CreateAlunoData) {
  return repo.create(data);
}

export async function atualizarAluno(id: number, data: Parameters<typeof repo.update>[1]) {
  const aluno = await repo.update(id, data);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return aluno;
}

export async function deletarAluno(id: number) {
  const removido = await repo.remove(id);
  if (!removido) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
}
