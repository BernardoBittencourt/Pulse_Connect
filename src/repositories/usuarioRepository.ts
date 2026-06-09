import { supabase } from '../db/supabaseClient';

export interface Usuario {
  id_usuario: number;
  nome: string;
  email: string;
  senha: string;
  cpf: string;
  foto_url?: string;
}

export interface CreateUsuarioData {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
  foto_url?: string;
}

export async function findAll(): Promise<Usuario[]> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .order('id_usuario');
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('id_usuario', id)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function findByEmail(email: string): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('email', email)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function findByCpf(cpf: string): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('cpf', cpf)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function create(data: CreateUsuarioData): Promise<Usuario> {
  const { data: result, error } = await supabase
    .from('usuario')
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Usuario, 'id_usuario'>>
): Promise<Usuario | null> {
  const { data: result, error } = await supabase
    .from('usuario')
    .update(data)
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

export async function remove(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from('usuario')
    .delete({ count: 'exact' })
    .eq('id_usuario', id);
  if (error) throw error;
  return (count ?? 0) > 0;
}
