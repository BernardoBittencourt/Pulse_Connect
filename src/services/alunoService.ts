import * as repo from '../repositories/alunoRepository';
import { CreateAlunoData, AlunoFiltros } from '../repositories/alunoRepository';
import { NotFoundError } from '../errors/AppError';
import { AlunoFiltros } from '../repositories/alunoRepository';

export async function listarAlunos(filtros: AlunoFiltros = {}) {
  // Regra de negócio RF009: sem o parâmetro `ativo`, retornar apenas alunos
  // ativos (default = true). Para ver ex-alunos, o cliente precisa passar
  // explicitamente ativo=false.
  const filtrosNormalizados: AlunoFiltros = {
    ...filtros,
    ativo: filtros.ativo === undefined ? true : filtros.ativo,
  };
  return repo.findAllComUsuario(filtrosNormalizados);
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