import { supabase } from '../db/supabaseClient';

export interface Oportunidade {
  id_oportunidade: number;
  titulo: string;
  empresa: string;
  tipo: string;
  modalidade: string;
  cidade: string | null;
  descricao: string | null;
  nivel: string | null;
  prazo: string;
}

export interface OportunidadeFiltros {
  tipo?: string;
  busca?: string;
}

/**
 * SELECT campos FROM oportunidade WHERE ativo = true ORDER BY prazo ASC.
 * Filtros opcionais:
 * - `tipo`: match exato na coluna tipo (Vaga, Evento, Estágio, Bolsa de Estudo)
 * - `busca`: busca parcial case-insensitive em titulo OR empresa (OR lógico do PostgREST)
 */
export async function findAll(filtros: OportunidadeFiltros = {}): Promise<Oportunidade[]> {
  let query = supabase
    .from('oportunidade')
    .select('id_oportunidade, titulo, empresa, tipo, modalidade, cidade, descricao, nivel, prazo')
    .eq('ativo', true)
    .order('prazo', { ascending: true });

  if (filtros.tipo) {
    query = query.eq('tipo', filtros.tipo);
  }

  if (filtros.busca) {
    query = query.or(`titulo.ilike.%${filtros.busca}%,empresa.ilike.%${filtros.busca}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}
