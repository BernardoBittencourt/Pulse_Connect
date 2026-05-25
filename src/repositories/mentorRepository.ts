import { supabase } from '../db/supabaseClient';

export interface Mentor {
  id_usuario: number;
  tipo_vinculo: string;
  disponibilidade: string;
  id_coordenador: number;
}

export interface CreateMentorData {
  id_usuario: number;
  tipo_vinculo: string;
  disponibilidade: string;
  id_coordenador: number;
}

// filtra mentores com disponibilidade 'inativo' para expor apenas ativos
export async function findAll(): Promise<Mentor[]> {
  const { data, error } = await supabase
    .from('mentor')
    .select('*')
    .neq('disponibilidade', 'inativo')
    .order('id_usuario');
  if (error) throw error;
  return data ?? [];
}

// retorna null para mentor inativo; use findByIdIncludeInactive para verificar existência sem esse filtro
export async function findById(id: number): Promise<Mentor | null> {
  const { data, error } = await supabase
    .from('mentor')
    .select('*')
    .eq('id_usuario', id)
    .neq('disponibilidade', 'inativo')
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

// necessário para inativação: permite localizar o mentor mesmo se já estiver inativo
export async function findByIdIncludeInactive(id: number): Promise<Mentor | null> {
  const { data, error } = await supabase
    .from('mentor')
    .select('*')
    .eq('id_usuario', id)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function create(data: CreateMentorData): Promise<Mentor> {
  const { data: result, error } = await supabase
    .from('mentor')
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Mentor, 'id_usuario'>>
): Promise<Mentor | null> {
  const { data: result, error } = await supabase
    .from('mentor')
    .update(data)
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

// marca disponibilidade como 'inativo' em vez de excluir para preservar histórico de mentorias vinculadas (RN13)
export async function inactivate(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from('mentor')
    .update({ disponibilidade: 'inativo' }, { count: 'exact' })
    .eq('id_usuario', id);
  if (error) throw error;
  return (count ?? 0) > 0;
}
