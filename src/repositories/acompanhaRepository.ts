import { supabase } from "../db/supabaseClient";

export interface Acompanha {
  id_mentor: number;
  id_aluno: number;
  id_programa: number;
}

export interface CreateAcompanhaData {
  id_mentor: number;
  id_aluno: number;
  id_programa: number;
}

export async function create(data: CreateAcompanhaData): Promise<Acompanha> {
  const { data: result, error } = await supabase
    .from("acompanha")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result as Acompanha;
}
