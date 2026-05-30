import { supabase } from "../db/supabaseClient";

export interface Mentoria {
  id_mentoria: number;
  formato: string;
  tema: string;
  duracao: number;
  data: string;
}

export interface CreateMentoriaData {
  formato: string;
  tema: string;
  duracao: number;
  data: string;
}

export interface Realiza {
  id_mentor: number;
  id_mentoria: number;
}

export interface ParticipaMentoria {
  id_mentoria: number;
  id_aluno: number;
}

export async function findAll(): Promise<Mentoria[]> {
  const { data, error } = await supabase
    .from("mentoria")
    .select("*")
    .order("id_mentoria");
  if (error) throw error;
  return data ?? [];
}

export async function findById(id: number): Promise<Mentoria | null> {
  const { data, error } = await supabase
    .from("mentoria")
    .select("*")
    .eq("id_mentoria", id)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function create(data: CreateMentoriaData): Promise<Mentoria> {
  const { data: result, error } = await supabase
    .from("mentoria")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id: number,
  data: Partial<Omit<Mentoria, "id_mentoria">>,
): Promise<Mentoria | null> {
  const { data: result, error } = await supabase
    .from("mentoria")
    .update(data)
    .eq("id_mentoria", id)
    .select()
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return result ?? null;
}

// exclui fisicamente; mentoria não adota inativação lógica como mentor (RN13 não se aplica aqui)
export async function remove(id: number): Promise<boolean> {
  const { error, count } = await supabase
    .from("mentoria")
    .delete({ count: "exact" })
    .eq("id_mentoria", id);
  if (error) throw error;
  return (count ?? 0) > 0;
}

export async function createRealiza(data: Realiza): Promise<Realiza> {
  const { data: result, error } = await supabase
    .from("realiza")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function createParticipaMentoria(
  data: ParticipaMentoria,
): Promise<ParticipaMentoria> {
  const { data: result, error } = await supabase
    .from("participa_mentoria")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}
