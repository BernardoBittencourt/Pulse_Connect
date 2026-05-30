import { supabase } from "../db/supabaseClient";

export interface MentorRow {
  id_usuario: number;
  tipo_vinculo: string;
  disponibilidade: string;
  especialidade: string | null;
  ativo: boolean;
  id_coordenador: number;
}

export interface CreateMentorData {
  id_usuario: number;
  tipo_vinculo: string;
  disponibilidade: string;
  id_coordenador: number;
  especialidade?: string | null;
  ativo?: boolean;
}

export async function findAll(): Promise<MentorRow[]> {
  const { data, error } = await supabase
    .from("mentor")
    .select("*")
    .eq("ativo", true)
    .order("id_usuario");
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<MentorRow | null> {
  const { data, error } = await supabase
    .from("mentor")
    .select("*")
    .eq("id_usuario", id)
    .eq("ativo", true)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function findByIdIncludeInactive(
  id: number,
): Promise<MentorRow | null> {
  const { data, error } = await supabase
    .from("mentor")
    .select("*")
    .eq("id_usuario", id)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function create(data: CreateMentorData): Promise<MentorRow> {
  const { data: result, error } = await supabase
    .from("mentor")
    .insert({ ...data, ativo: data.ativo ?? true })
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<MentorRow, "id_usuario">>,
): Promise<MentorRow | null> {
  const { data: result, error } = await supabase
    .from("mentor")
    .update(data)
    .eq("id_usuario", id)
    .select()
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return result ?? null;
}

// RN13: inativação lógica — seta ativo para false
export async function inactivate(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from("mentor")
    .update({ ativo: false }, { count: "exact" })
    .eq("id_usuario", id);
  if (error) throw error;
  return (count ?? 0) > 0;
}
