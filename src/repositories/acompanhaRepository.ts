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

export interface MentorandoResumo {
  id_usuario: number;
  nome: string;
  email: string;
  id_programa: number;
  programa: string;
}

type UsuarioJoin = {
  nome: string;
  email: string;
};

type AlunoJoin = {
  usuario: UsuarioJoin | UsuarioJoin[];
};

type ProgramaJoin = {
  titulo: string;
};

interface MentorandoRow {
  id_aluno: number;
  id_programa: number;
  aluno: AlunoJoin | AlunoJoin[] | null;
  programa: ProgramaJoin | ProgramaJoin[] | null;
}

// Verifica se já existe um vínculo idêntico (mentor, aluno, programa)
export async function findExact(
  idMentor: number,
  idAluno: number,
  idPrograma: number,
): Promise<Acompanha | null> {
  const { data, error } = await supabase
    .from("acompanha")
    .select("*")
    .eq("id_mentor", idMentor)
    .eq("id_aluno", idAluno)
    .eq("id_programa", idPrograma)
    .maybeSingle();
  if (error) throw error;
  return data ?? null;
}

// Verifica se existe qualquer vínculo entre mentor e aluno (independente do programa)
export async function existsVinculo(
  idMentor: number,
  idAluno: number,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("acompanha")
    .select("id_mentor")
    .eq("id_mentor", idMentor)
    .eq("id_aluno", idAluno)
    .limit(1);
  if (error) throw error;
  return (data ?? []).length > 0;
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

export async function remove(
  idMentor: number,
  idAluno: number,
  idPrograma: number,
): Promise<boolean> {
  const { error, count } = await supabase
    .from("acompanha")
    .delete({ count: "exact" })
    .eq("id_mentor", idMentor)
    .eq("id_aluno", idAluno)
    .eq("id_programa", idPrograma);
  if (error) throw error;
  return (count ?? 0) > 0;
}

export async function findByAlunoId(idAluno: number): Promise<Acompanha[]> {
  const { data, error } = await supabase
    .from("acompanha")
    .select("*")
    .eq("id_aluno", idAluno)
    .order("id_programa");
  if (error) throw error;
  return (data ?? []) as Acompanha[];
}

export async function findMentorandosByMentorId(
  idMentor: number,
): Promise<MentorandoResumo[]> {
  const { data, error } = await supabase
    .from("acompanha")
    .select("id_aluno, id_programa, aluno!inner(usuario!inner(nome, email)), programa!inner(titulo)")
    .eq("id_mentor", idMentor)
    .order("id_aluno");
  if (error) throw error;

  const rows = (data ?? []) as MentorandoRow[];
  return rows
    .map((row) => {
      const aluno = Array.isArray(row.aluno) ? row.aluno[0] : row.aluno;
      if (!aluno) return null;
      const usuario = Array.isArray(aluno.usuario)
        ? aluno.usuario[0]
        : aluno.usuario;
      if (!usuario) return null;
      const prog = Array.isArray(row.programa) ? row.programa[0] : row.programa;
      return {
        id_usuario: row.id_aluno,
        nome: usuario.nome,
        email: usuario.email,
        id_programa: row.id_programa,
        programa: prog?.titulo ?? '—',
      };
    })
    .filter((row): row is MentorandoResumo => row !== null);
}
