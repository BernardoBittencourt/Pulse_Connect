import { supabase } from "../db/supabaseClient";

export interface AnotacaoPrivadaRow {
  id_mentor: number;
  id_aluno: number;
  data_registro: string;
  conteudo_texto: string;
}

export interface CreateAnotacaoData {
  id_mentor: number;
  id_aluno: number;
  conteudo_texto: string;
}

// Retorna todas as anotações de um aluno feitas por um mentor específico
// RN13: visível apenas para o coordenador e o mentor autor
export async function findByAlunoAndMentor(
  id_aluno: number,
  id_mentor: number,
): Promise<AnotacaoPrivadaRow[]> {
  const { data, error } = await supabase
    .from("anotacao_privada")
    .select("*")
    .eq("id_aluno", id_aluno)
    .eq("id_mentor", id_mentor)
    .order("data_registro", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

// Retorna todas as anotações de um aluno (uso do coordenador — vê tudo)
export async function findByAluno(
  id_aluno: number,
): Promise<AnotacaoPrivadaRow[]> {
  const { data, error } = await supabase
    .from("anotacao_privada")
    .select("*")
    .eq("id_aluno", id_aluno)
    .order("data_registro", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

// Retorna todas as anotações feitas por um mentor
export async function findByMentor(
  id_mentor: number,
): Promise<AnotacaoPrivadaRow[]> {
  const { data, error } = await supabase
    .from("anotacao_privada")
    .select("*")
    .eq("id_mentor", id_mentor)
    .order("data_registro", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function create(
  data: CreateAnotacaoData,
): Promise<AnotacaoPrivadaRow> {
  const { data: result, error } = await supabase
    .from("anotacao_privada")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

// Remove anotação pela chave composta (mentor + aluno + data)
export async function remove(
  id_mentor: number,
  id_aluno: number,
  data_registro: string,
): Promise<boolean> {
  const { error, count } = await supabase
    .from("anotacao_privada")
    .delete({ count: "exact" })
    .eq("id_mentor", id_mentor)
    .eq("id_aluno", id_aluno)
    .eq("data_registro", data_registro);
  if (error) throw error;
  return (count ?? 0) > 0;
}
