import { supabase } from "../db/supabaseClient";

export interface GerenciaRow {
  id_coordenador: number;
  id_programa: number;
}

export interface CreateGerenciaData {
  id_coordenador: number;
  id_programa: number;
}

export async function findAll(): Promise<GerenciaRow[]> {
  const { data, error } = await supabase.from("gerencia").select("*");
  if (error) throw error;
  return data ?? [];
}

export async function findByPrograma(
  id_programa: number,
): Promise<GerenciaRow[]> {
  const { data, error } = await supabase
    .from("gerencia")
    .select("*")
    .eq("id_programa", id_programa);
  if (error) throw error;
  return data ?? [];
}

export async function findByCoordenador(
  id_coordenador: number,
): Promise<GerenciaRow[]> {
  const { data, error } = await supabase
    .from("gerencia")
    .select("*")
    .eq("id_coordenador", id_coordenador);
  if (error) throw error;
  return data ?? [];
}

export async function findOne(
  id_coordenador: number,
  id_programa: number,
): Promise<GerenciaRow | null> {
  const { data, error } = await supabase
    .from("gerencia")
    .select("*")
    .eq("id_coordenador", id_coordenador)
    .eq("id_programa", id_programa)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function create(data: CreateGerenciaData): Promise<GerenciaRow> {
  const { data: result, error } = await supabase
    .from("gerencia")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function remove(
  id_coordenador: number,
  id_programa: number,
): Promise<boolean> {
  const { error, count } = await supabase
    .from("gerencia")
    .delete({ count: "exact" })
    .eq("id_coordenador", id_coordenador)
    .eq("id_programa", id_programa);
  if (error) throw error;
  return (count ?? 0) > 0;
}
