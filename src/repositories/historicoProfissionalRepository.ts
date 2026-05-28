import { supabase } from '../db/supabaseClient';

export interface HistoricoProfissional {
  id_historico: number;
  cargo: string;
  empresa: string;
  data_inicio: string;
  data_fim: string | null;
  id_usuario: number;
}

export interface CreateHistoricoData {
  cargo: string;
  empresa: string;
  data_inicio: string;
  data_fim?: string | null;
  id_usuario: number;
}

export type UpdateHistoricoData = Partial<Omit<HistoricoProfissional, 'id_historico' | 'id_usuario'>>;

export async function findAllByUsuario(idUsuario: number): Promise<HistoricoProfissional[]> {
  const { data, error } = await supabase
    .from('historico_profissional')
    .select('*')
    .eq('id_usuario', idUsuario)
    .order('data_inicio', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function create(data: CreateHistoricoData): Promise<HistoricoProfissional> {
  const { data: result, error } = await supabase
    .from('historico_profissional')
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  idHistorico: number,
  idUsuario: number,
  data: UpdateHistoricoData,
): Promise<HistoricoProfissional | null> {
  const { data: result, error } = await supabase
    .from('historico_profissional')
    .update(data)
    .eq('id_historico', idHistorico)
    .eq('id_usuario', idUsuario)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

export async function remove(idHistorico: number, idUsuario: number): Promise<boolean> {
  const { error, count } = await supabase
    .from('historico_profissional')
    .delete({ count: 'exact' })
    .eq('id_historico', idHistorico)
    .eq('id_usuario', idUsuario);
  if (error) throw error;
  return (count ?? 0) > 0;
}
