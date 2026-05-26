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

export interface AlunoFiltros {
  nome?: string;
  cpf?: string;
  email?: string;
  ativo?: boolean;
}

export async function findAll(filtros: AlunoFiltros = {}): Promise<Aluno[]> {
  let query = supabase
    .from('aluno')
    .select('*, usuario(nome, email, cpf)')
    .order('id_usuario');

  if (filtros.ativo !== undefined) {
    query = query.eq('ativo', filtros.ativo);
  } else {
    query = query.eq('ativo', true);
  }

  if (filtros.nome) {
    query = query.ilike('usuario.nome', `%${filtros.nome}%`);
  }

  if (filtros.cpf) {
    query = query.eq('usuario.cpf', filtros.cpf);
  }

  if (filtros.email) {
    query = query.ilike('usuario.email', `%${filtros.email}%`);
  }

  const { data, error } = await query;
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

// função que inativa um aluno e retorna true se a operação foi bem-sucedida, ou false se o aluno não existia
export async function inactivate(id: number): Promise<boolean> {
  const { data, error } = await supabase
    .from('aluno')
    .update({ ativo: false })
    .eq('id_usuario', id)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data !== null;
}
