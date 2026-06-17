import * as repo from '../repositories/oportunidadeRepository';
import { OportunidadeFiltros, Oportunidade } from '../repositories/oportunidadeRepository';

export async function listarOportunidades(filtros: OportunidadeFiltros) {
  return repo.findAll(filtros);
}

export async function criarOportunidade(data: Omit<Oportunidade, 'id_oportunidade'>) {
  return repo.create(data);
}

export async function atualizarOportunidade(id: number, data: Partial<Oportunidade>) {
  return repo.update(id, data);
}

export async function removerOportunidade(id: number) {
  return repo.remove(id);
}