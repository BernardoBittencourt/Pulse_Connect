import * as repo from '../repositories/dashboardRepository';

export interface DashboardData {
  total_alunos_ativos: number;
  total_conectados: number;
  total_capacitados: number;
  total_transformados: number;
  taxa_empregabilidade: number;
  concluintes_por_programa: repo.ConcluintePorPrograma[];
}

export async function getDashboard(): Promise<DashboardData> {
  const [totalAtivos, comHistorico, concluintes, conectados, capacitados, transformados] =
    await Promise.all([
      repo.countAlunosAtivos(),
      repo.countAlunosComHistorico(),
      repo.concluintesPorPrograma(),
      repo.countByCategoria('conectado'),
      repo.countByCategoria('capacitado'),
      repo.countByCategoria('transformado'),
    ]);

  const taxa =
    totalAtivos > 0
      ? parseFloat(((comHistorico / totalAtivos) * 100).toFixed(2))
      : 0;

  return {
    total_alunos_ativos: totalAtivos,
    total_conectados: conectados,
    total_capacitados: capacitados,
    total_transformados: transformados,
    taxa_empregabilidade: taxa,
    concluintes_por_programa: concluintes,
  };
}
