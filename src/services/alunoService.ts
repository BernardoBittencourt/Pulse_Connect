import * as repo from '../repositories/alunoRepository';
import { CreateAlunoData } from '../repositories/alunoRepository';
import { NotFoundError } from '../errors/AppError';
import { AlunoFiltros } from '../repositories/alunoRepository';

// Service para gerenciar alunos, utilizando as funções do repositório e tratando erros adequadamente
export async function listarAlunos(filtros: AlunoFiltros = {}) {
  return repo.findAll(filtros);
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

// função que inativa um aluno e lança NotFoundError se o aluno não existir 
export async function deletarAluno(id: number) {
  const inativado = await repo.inactivate(id);
  if (!inativado) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
}