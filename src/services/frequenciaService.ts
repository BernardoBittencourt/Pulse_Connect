import * as repo from '../repositories/frequenciaRepository';
import * as alunoRepo from '../repositories/alunoRepository';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export async function buscarFrequencia(id_aluno: number) {
  const aluno = await alunoRepo.findByIdIncludeInactive(id_aluno);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id_aluno} não encontrado`);
  return repo.findByAluno(id_aluno);
}

export async function salvarFrequencia(
  id_aluno: number,
  registros: { id: number; status: string }[],
) {
  const aluno = await alunoRepo.findByIdIncludeInactive(id_aluno);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id_aluno} não encontrado`);

  if (!Array.isArray(registros) || registros.length === 0) {
    throw new BadRequestError('Nenhum registro de frequência fornecido');
  }

  const validos = registros.filter(
    (r) => r.status === 'presente' || r.status === 'ausente',
  );
  if (validos.length === 0) {
    throw new BadRequestError('Status inválido — use "presente" ou "ausente"');
  }

  await repo.upsertMany(
    validos.map((r) => ({
      id_aluno,
      id_aula: Number(r.id),
      status: r.status as 'presente' | 'ausente',
    })),
  );
}
