import * as repo from "../repositories/anotacaoPrivadaRepository";
import { CreateAnotacaoData } from "../repositories/anotacaoPrivadaRepository";
import { NotFoundError } from "../errors/AppError";

// RN13: coordenador vê todas as anotações de um aluno (de todos os mentores)
export async function listarPorAluno(id_aluno: number) {
  return repo.findByAluno(id_aluno);
}

// RN13: mentor vê apenas suas próprias anotações sobre um aluno
export async function listarPorAlunoEMentor(
  id_aluno: number,
  id_mentor: number,
) {
  return repo.findByAlunoAndMentor(id_aluno, id_mentor);
}

// Mentor pode listar todas as suas anotações (sobre todos os alunos vinculados)
export async function listarPorMentor(id_mentor: number) {
  return repo.findByMentor(id_mentor);
}

// RF012 / RF013 — mentor registra observação qualitativa sobre mentorando
export async function criarAnotacao(data: CreateAnotacaoData) {
  return repo.create(data);
}

// RN13: somente o mentor autor ou coordenador pode remover
export async function deletarAnotacao(
  id_mentor: number,
  id_aluno: number,
  data_registro: string,
) {
  const removida = await repo.remove(id_mentor, id_aluno, data_registro);
  if (!removida)
    throw new NotFoundError(
      `Anotação do mentor ${id_mentor} sobre o aluno ${id_aluno} em ${data_registro} não encontrada`,
    );
}
