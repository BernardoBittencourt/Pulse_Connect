import * as repo from '../repositories/oportunidadeRepository';
import { OportunidadeFiltros } from '../repositories/oportunidadeRepository';

/**
 * Lista oportunidades ativas com filtros opcionais.
 * `tipo` filtra por categoria exata; `busca` faz busca parcial em título e empresa.
 * Resultado ordenado por prazo ascendente.
 */
export async function listarOportunidades(filtros: OportunidadeFiltros) {
  return repo.findAll(filtros);
}
