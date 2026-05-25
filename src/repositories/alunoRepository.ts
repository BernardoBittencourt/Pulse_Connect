import { supabase } from '../db/supabaseClient';

export interface Aluno {
  id_usuario: number;
  id_mentor: number | null;
  ativo: boolean;
}

export interface CreateAlunoData {
  id_usuario: number;
  id_mentor?: number | null;
  ativo?: boolean;
}

export async function findAll(): Promise<Aluno[]> {
  const { data, error } = await supabase
    .from('aluno')
    .select('*')
    .order('id_usuario');
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<Aluno | null> {
  const { data, error } = await supabase
    .from('aluno')
    .select('*')
    .eq('id_usuario', id)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function create(data: CreateAlunoData): Promise<Aluno> {
  const { data: result, error } = await supabase
    .from('aluno')
    .insert({ ...data, ativo: data.ativo ?? true })
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Aluno, 'id_usuario'>>
): Promise<Aluno | null> {
  const { data: result, error } = await supabase
    .from('aluno')
    .update(data)
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

export async function remove(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from('aluno')
    .delete({ count: 'exact' })
    .eq('id_usuario', id);
  if (error) throw error;
  return (count ?? 0) > 0;
}
