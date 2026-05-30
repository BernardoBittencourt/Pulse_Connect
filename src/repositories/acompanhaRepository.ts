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
}

type UsuarioJoin = {
  nome: string;
  email: string;
};

type AlunoJoin = {
  usuario: UsuarioJoin | UsuarioJoin[];
};

interface MentorandoRow {
  id_aluno: number;
  id_programa: number;
  aluno: AlunoJoin | AlunoJoin[] | null;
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

export async function findMentorandosByMentorId(
  idMentor: number,
): Promise<MentorandoResumo[]> {
  const { data, error } = await supabase
    .from("acompanha")
    .select("id_aluno, id_programa, aluno!inner(usuario!inner(nome, email))")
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
      return {
        id_usuario: row.id_aluno,
        nome: usuario.nome,
        email: usuario.email,
        id_programa: row.id_programa,
      };
    })
    .filter((row): row is MentorandoResumo => row !== null);
}
