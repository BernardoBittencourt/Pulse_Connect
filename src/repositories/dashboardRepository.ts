import { supabase } from '../db/supabaseClient';

export interface ConcluintePorPrograma {
  id_programa: number;
  nome_programa: string;
  total_concluintes: number;
}

// Total de alunos com ativo = true — COUNT via Supabase (head: true evita trazer linhas)
export async function countAlunosAtivos(): Promise<number> {
  const { count, error } = await supabase
    .from('aluno')
    .select('*', { count: 'exact', head: true })
    .eq('ativo', true);
  if (error) throw error;
  return count ?? 0;
}

// Alunos ativos que possuem ao menos 1 registro em historico_profissional
// Busca os ids distintos com histórico e conta via COUNT quantos são ativos
export async function countAlunosComHistorico(): Promise<number> {
  const { data, error: histError } = await supabase
    .from('historico_profissional')
    .select('id_aluno');
  if (histError) throw histError;

  const idsComHistorico = [...new Set((data ?? []).map((h) => h.id_aluno))];
  if (idsComHistorico.length === 0) return 0;

  const { count, error } = await supabase
    .from('aluno')
    .select('*', { count: 'exact', head: true })
    .eq('ativo', true)
    .in('id_usuario', idsComHistorico);
  if (error) throw error;
  return count ?? 0;
}

// Concluintes agrupados por programa
// status_conclusao = 1 representa "concluído" (convenção adotada pela equipe)
export async function concluintesPorPrograma(): Promise<ConcluintePorPrograma[]> {
  const { data, error } = await supabase
    .from('matricula')
    .select('id_programa, programa(id_programa, titulo)')
    .eq('status_conclusao', 1);
  if (error) throw error;

  // Agrupa em memória por programa
  const mapa = new Map<number, ConcluintePorPrograma>();
  for (const row of data ?? []) {
    const prog = row.programa as { id_programa: number; titulo: string } | null;
    if (!prog) continue;
    if (mapa.has(prog.id_programa)) {
      mapa.get(prog.id_programa)!.total_concluintes++;
    } else {
      mapa.set(prog.id_programa, {
        id_programa: prog.id_programa,
        nome_programa: prog.titulo,
        total_concluintes: 1,
      });
    }
  }

  return Array.from(mapa.values()).sort((a, b) => a.id_programa - b.id_programa);
}
