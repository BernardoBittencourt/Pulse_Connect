import * as repo from "../repositories/participaEventoRepository";
import { CreateParticipaEventoData } from "../repositories/participaEventoRepository";
import { NotFoundError, ConflictError } from "../errors/AppError";

export async function listarParticipacoes() {
  return repo.findAll();
}

export async function listarPorEvento(id_evento: number) {
  return repo.findByEvento(id_evento);
}

export async function listarPorAluno(id_aluno: number) {
  return repo.findByAluno(id_aluno);
}

export async function buscarParticipacao(id_evento: number, id_aluno: number) {
  const participacao = await repo.findOne(id_evento, id_aluno);
  if (!participacao)
    throw new NotFoundError(
      `Participação do aluno ${id_aluno} no evento ${id_evento} não encontrada`,
    );
  return participacao;
}

export async function registrarParticipacao(data: CreateParticipaEventoData) {
  const existente = await repo.findOne(data.id_evento, data.id_aluno);
  if (existente)
    throw new ConflictError(
      `Aluno ${data.id_aluno} já está registrado no evento ${data.id_evento}`,
    );
  return repo.create(data);
}

// RF002 — atualiza presença (true/false)
export async function atualizarPresenca(
  id_evento: number,
  id_aluno: number,
  presenca: boolean,
) {
  const participacao = await repo.findOne(id_evento, id_aluno);
  if (!participacao)
    throw new NotFoundError(
      `Participação do aluno ${id_aluno} no evento ${id_evento} não encontrada`,
    );
  const atualizada = await repo.update(id_evento, id_aluno, presenca);
  if (!atualizada)
    throw new NotFoundError(
      `Participação do aluno ${id_aluno} no evento ${id_evento} não encontrada`,
    );
  return atualizada;
}

export async function removerParticipacao(id_evento: number, id_aluno: number) {
  const removida = await repo.remove(id_evento, id_aluno);
  if (!removida)
    throw new NotFoundError(
      `Participação do aluno ${id_aluno} no evento ${id_evento} não encontrada`,
    );
}
