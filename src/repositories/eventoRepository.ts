import { supabase } from '../db/supabaseClient';

export interface Evento {
  id_evento: number;
  nome: string;
  data: string;
  local: string;
}

export interface CreateEventoData {
  nome: string;
  data: string;
  local: string;
}

export async function findAll(): Promise<Evento[]> {
  const { data, error } = await supabase
    .from('evento')
    .select('*')
    .order('id_evento');
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<Evento | null> {
  const { data, error } = await supabase
    .from('evento')
    .select('*')
    .eq('id_evento', id)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function create(data: CreateEventoData): Promise<Evento> {
  const { data: result, error } = await supabase
    .from('evento')
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Evento, 'id_evento'>>
): Promise<Evento | null> {
  const { data: result, error } = await supabase
    .from('evento')
    .update(data)
    .eq('id_evento', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

export async function remove(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from('evento')
    .delete({ count: 'exact' })
    .eq('id_evento', id);
  if (error) throw error;
  return (count ?? 0) > 0;
}
