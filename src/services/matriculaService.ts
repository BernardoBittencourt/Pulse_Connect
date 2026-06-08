import * as repo from "../repositories/matriculaRepository";
import { CreateMatriculaData } from "../repositories/matriculaRepository";
import { NotFoundError, ConflictError } from "../errors/AppError";

export async function listarMatriculas() {
  return repo.findAll();
}

export async function listarPorAluno(id_aluno: number) {
  return repo.findByAluno(id_aluno);
}

export async function listarPorPrograma(id_programa: number) {
  return repo.findByPrograma(id_programa);
}

export async function buscarMatricula(id_programa: number, id_aluno: number) {
  const matricula = await repo.findOne(id_programa, id_aluno);
  if (!matricula)
    throw new NotFoundError(
      `Matrícula do aluno ${id_aluno} no programa ${id_programa} não encontrada`,
    );
  return matricula;
}

export async function criarMatricula(data: CreateMatriculaData) {
  // Impede matrícula duplicada no mesmo programa
  const existente = await repo.findOne(data.id_programa, data.id_aluno);
  if (existente)
    throw new ConflictError(
      `Aluno ${data.id_aluno} já está matriculado no programa ${data.id_programa}`,
    );
  return repo.create(data);
}

export async function atualizarMatricula(
  id_programa: number,
  id_aluno: number,
  data: Parameters<typeof repo.update>[2],
) {
  const matricula = await repo.findOne(id_programa, id_aluno);
  if (!matricula)
    throw new NotFoundError(
      `Matrícula do aluno ${id_aluno} no programa ${id_programa} não encontrada`,
    );
  const atualizada = await repo.update(id_programa, id_aluno, data);
  if (!atualizada)
    throw new NotFoundError(
      `Matrícula do aluno ${id_aluno} no programa ${id_programa} não encontrada`,
    );
  return atualizada;
}

export async function deletarMatricula(id_programa: number, id_aluno: number) {
  const removida = await repo.remove(id_programa, id_aluno);
  if (!removida)
    throw new NotFoundError(
      `Matrícula do aluno ${id_aluno} no programa ${id_programa} não encontrada`,
    );
}
