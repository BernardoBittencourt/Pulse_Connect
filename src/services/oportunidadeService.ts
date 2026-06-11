import * as repo from '../repositories/oportunidadeRepository';
import { OportunidadeFiltros } from '../repositories/oportunidadeRepository';

export async function listarOportunidades(filtros: OportunidadeFiltros) {
  return repo.findAll(filtros);
}
