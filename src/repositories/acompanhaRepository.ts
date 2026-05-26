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

export interface Mentorando {
  id_usuario: number;
  nome: string;
  email: string;
  id_programa: number;
}

export async function create(data: CreateAcompanhaData): Promise<Acompanha> {
  const { data: result, error } = await supabase
    .from("acompanha")
    .insert(data)
    .select()
    .single();
  if (error) throw error;
  return result;
}

export async function findMentorandosByMentor(
  id_mentor: number,
): Promise<Mentorando[]> {
  const { data, error } = await supabase
    .from("acompanha")
    .select(
      "id_programa, aluno:aluno!inner(id_usuario, usuario!inner(nome, email))",
    )
    .eq("id_mentor", id_mentor)
    .order("id_aluno");
  if (error) throw error;

  const rows = (data ?? []) as any[];
  return rows
    .map((row) => {
      const aluno = Array.isArray(row.aluno) ? row.aluno[0] : row.aluno;
      if (!aluno) return null;
      const usuario = Array.isArray(aluno.usuario)
        ? aluno.usuario[0]
        : aluno.usuario;
      if (!usuario) return null;
      return {
        id_usuario: aluno.id_usuario,
        nome: usuario.nome,
        email: usuario.email,
        id_programa: row.id_programa,
      } as Mentorando;
    })
    .filter((row): row is Mentorando => row !== null);
}
