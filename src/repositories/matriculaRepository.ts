import { supabase } from "../db/supabaseClient";

export interface MatriculaRow {
  id_programa: number;
  id_aluno: number;
  status_conclusao: number;
  data_ingresso: string;
}

export interface CreateMatriculaData {
  id_programa: number;
  id_aluno: number;
  status_conclusao: number;
  data_ingresso: string;
}

export async function findAll(): Promise<MatriculaRow[]> {
  const { data, error } = await supabase
    .from("matricula")
    .select("*")
    .order("data_ingresso", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function findByAluno(id_aluno: number): Promise<MatriculaRow[]> {
  const { data, error } = await supabase
    .from("matricula")
    .select("*")
    .eq("id_aluno", id_aluno)
    .order("data_ingresso", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function findByPrograma(
  id_programa: number,
): Promise<MatriculaRow[]> {
  const { data, error } = await supabase
    .from("matricula")
    .select("*")
    .eq("id_programa", id_programa);
  if (error) throw error;
  return data ?? [];
}

export async function findOne(
  id_programa: number,
  id_aluno: number,
): Promise<MatriculaRow | null> {
  const { data, error } = await supabase
    .from("matricula")
    .select("*")
    .eq("id_programa", id_programa)
    .eq("id_aluno", id_aluno)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function create(data: CreateMatriculaData): Promise<MatriculaRow> {
  const { data: result, error } = await supabase
    .from("matricula")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function update(
  id_programa: number,
  id_aluno: number,
  data: Partial<Pick<MatriculaRow, "status_conclusao" | "data_ingresso">>,
): Promise<MatriculaRow | null> {
  const { data: result, error } = await supabase
    .from("matricula")
    .update(data)
    .eq("id_programa", id_programa)
    .eq("id_aluno", id_aluno)
    .select()
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return result ?? null;
}

export async function remove(
  id_programa: number,
  id_aluno: number,
): Promise<boolean> {
  const { error, count } = await supabase
    .from("matricula")
    .delete({ count: "exact" })
    .eq("id_programa", id_programa)
    .eq("id_aluno", id_aluno);
  if (error) throw error;
  return (count ?? 0) > 0;
}
