import { supabase } from '../db/supabaseClient';

export interface Aluno {
  id_usuario: number;
  id_mentor: number | null;
  cpf: string;
  ativo: boolean;
}

export interface CreateAlunoData {
  id_usuario: number;
  id_mentor?: number | null;
  cpf: string;
}

export interface AlunoComUsuario extends Aluno {
  usuario: {
    nome: string;
    email: string;
    cpf: string;
  };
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

export async function findAllComUsuario(
  filtros: AlunoFiltros = {}
): Promise<AlunoComUsuario[]> {
  // !inner = INNER JOIN com usuario; necessário para que filtros em campos de
  // usuario (nome/cpf/email) eliminem linhas, em vez de virem como null.
  let query = supabase
    .from('aluno')
    .select('*, usuario!inner(nome, email, cpf)')
    .order('id_usuario');

  // 'ativo' mora na própria tabela aluno: filtro direto.
  if (filtros.ativo !== undefined) {
    query = query.eq('ativo', filtros.ativo);
  }

  // nome / cpf / email moram em usuario: usar notação de relação embebida.
  // ilike para busca parcial case-insensitive; eq para match exato em cpf.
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
  return (data ?? []) as unknown as AlunoComUsuario[];
}

export async function findById(id: number): Promise<Aluno | null> {
  const { data, error } = await supabase
    .from('aluno')
    .select('*')
    .eq('id_usuario', id)
    .eq('ativo', true)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

// usada pelo service para checar CPF duplicado (RN01)
export async function findByCpf(cpf: string): Promise<Aluno | null> {
  const { data, error } = await supabase
    .from('aluno')
    .select('*')
    .eq('cpf', cpf)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function findByIdComUsuario(id: number): Promise<AlunoComUsuario | null> {
const {data, error} = await supabase.from('aluno')
.select('*, usuario(nome, email)')
.eq('id_usuario', id)
.single();
if (error && error.code !== 'PGRST116') throw error;
return data ?? null;
}

export async function create(data: CreateAlunoData): Promise<Aluno> {
  const { data: result, error } = await supabase
    .from('aluno')
    .insert(data)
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
    .eq('ativo', true)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return result ?? null;
}

// função que inativa um aluno e retorna true se a operação foi bem-sucedida,
// ou false se o aluno não existia (ou já estava inativo).
export async function inactivate(id: number): Promise<boolean> {
  const { data, error } = await supabase
    .from('aluno')
    .update({ ativo: false })
    .eq('id_usuario', id)
    .eq('ativo', true)
    .select()
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data !== null;
}
