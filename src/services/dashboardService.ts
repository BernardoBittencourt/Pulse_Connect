import * as repo from '../repositories/dashboardRepository';

export interface DashboardData {
  total_alunos_ativos: number;
  taxa_empregabilidade: number;
  concluintes_por_programa: repo.ConcluintePorPrograma[];
}

export async function getDashboard(): Promise<DashboardData> {
  const [totalAtivos, comHistorico, concluintes] = await Promise.all([
    repo.countAlunosAtivos(),
    repo.countAlunosComHistorico(),
    repo.concluintesPorPrograma(),
  ]);

  // (alunos com >= 1 registro em historico_profissional / total_alunos_ativos) * 100
  const taxa =
    totalAtivos > 0
      ? parseFloat(((comHistorico / totalAtivos) * 100).toFixed(2))
      : 0;

  return {
    total_alunos_ativos: totalAtivos,
    taxa_empregabilidade: taxa,
    concluintes_por_programa: concluintes,
  };
}
