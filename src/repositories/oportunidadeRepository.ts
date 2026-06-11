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
