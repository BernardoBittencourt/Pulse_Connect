import { supabase } from '../db/supabaseClient';

export interface CoordData {
  area: string;
  telefone?: string | null;
  cargo?: string | null;
  data_admissao?: string | null;
  cidade_nascimento?: string | null;
  estado_nascimento?: string | null;
}

export interface MentorData {
  especialidade?: string | null;
  tipo_vinculo?: string | null;
  disponibilidade?: string | null;
}

export interface Usuario {
  id_usuario: number;
  nome: string;
  email: string;
  senha?: string;
  cpf: string;
  foto_url?: string | null;
  coordenador?: CoordData | null;
  mentor?: MentorData | null;
}

export interface CreateUsuarioData {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
  foto_url?: string | null;
}

/** SELECT * FROM usuario ORDER BY id_usuario. */
export async function findAll(): Promise<Usuario[]> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .order('id_usuario');
  if (error) throw error;
  return data ?? [];
}

// Seleciona campos específicos de coordenador para não expor dados desnecessários
const COORD_FIELDS = 'area, telefone, cargo, data_admissao, cidade_nascimento, estado_nascimento';

// Seleciona campos específicos de mentor para não expor dados desnecessários
const MENTOR_FIELDS = 'especialidade, tipo_vinculo, disponibilidade';

/**
 * SELECT usuario JOIN coordenador JOIN mentor WHERE id_usuario = id.
 * Inclui dados de coordenador e/ou mentor se existirem (LEFT JOIN implícito do PostgREST).
 * Retorna null se não encontrado.
 */
export async function findById(id: number): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select(`id_usuario, nome, email, cpf, foto_url, coordenador(${COORD_FIELDS}), mentor(${MENTOR_FIELDS})`)
    .eq('id_usuario', id)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return (data as unknown as Usuario) ?? null;
}

/**
 * SELECT usuario JOIN coordenador!inner WHERE email = email.
 * Usa INNER JOIN (!) para garantir que só retorna usuários que também são coordenadores.
 * Retorna null se não encontrado ou se o e-mail não pertencer a um coordenador.
 */
export async function findCoordByEmail(email: string): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select(`id_usuario, nome, email, cpf, foto_url, coordenador!inner(${COORD_FIELDS})`)
    .eq('email', email)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return (data as unknown as Usuario) ?? null;
}

/** UPDATE coordenador WHERE id_usuario = id. Persiste campos específicos do coordenador. */
export async function updateCoord(id: number, fields: Partial<CoordData>): Promise<void> {
  const { error } = await supabase
    .from('coordenador')
    .update(fields)
    .eq('id_usuario', id);
  if (error) throw error;
}

/** UPDATE mentor WHERE id_usuario = id. Persiste campos específicos do mentor. */
export async function updateMentor(id: number, fields: Partial<MentorData>): Promise<void> {
  const { error } = await supabase
    .from('mentor')
    .update(fields)
    .eq('id_usuario', id);
  if (error) throw error;
}

/**
 * SELECT * FROM usuario WHERE email ILIKE email (case-insensitive).
 * Retorna null se não encontrado.
 */
export async function findByEmail(email: string): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .ilike('email', email)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

/**
 * SELECT * FROM usuario WHERE cpf = cpf (match exato).
 * Retorna null se não encontrado.
 */
export async function findByCpf(cpf: string): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from('usuario')
    .select('*')
    .eq('cpf', cpf)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

/** INSERT INTO usuario. Retorna a linha criada. */
export async function create(data: CreateUsuarioData): Promise<Usuario> {
  const { data: result, error } = await supabase
    .from('usuario')
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

/** UPDATE usuario WHERE id_usuario = id. Retorna null se não encontrado. */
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

/** DELETE FROM usuario WHERE id_usuario = id. Retorna true se removido. */
export async function remove(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from('usuario')
    .delete({ count: 'exact' })
    .eq('id_usuario', id);
  if (error) throw error;
  return (count ?? 0) > 0;
}
