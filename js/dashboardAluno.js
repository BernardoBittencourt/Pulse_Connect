function normalizar(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

document.addEventListener('DOMContentLoaded', function () {

  let todasAtividades = [];

  getMockAluno().then(function (aluno) {
    renderProgramaBars(aluno.softSkills);
    todasAtividades = aluno.proximasAtividades || [];
    renderTabelaAtividades(todasAtividades);
  });

  // Filtra a tabela em tempo real
  const searchInput = document.getElementById('dashSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const q = normalizar(this.value.trim());
      if (!q) {
        renderTabelaAtividades(todasAtividades);
        return;
      }
      renderTabelaAtividades(
        todasAtividades.filter(function (a) {
          return normalizar(a.nome).includes(q) || normalizar(a.tipo).includes(q);
        })
      );
    });
  }

  // Barras de evolução (usa softSkills, escala 1-5 → %)
  function renderProgramaBars(skills) {
    const container = document.getElementById('programaBars');
    if (!container) return;

    container.innerHTML = skills.map(function (s) {
      const pct = Math.round((s.valor / 5) * 100);
      return `
        <div class="prog-row">
          <span class="prog-row__label">${esc(s.nome)}</span>
          <div class="prog-row__track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(s.nome)}">
            <div class="prog-row__fill" style="width:${pct}%;"></div>
          </div>
          <span class="prog-row__pct">${pct}%</span>
        </div>
      `;
    }).join('');
  }

  // Tabela de próximas atividades
  function renderTabelaAtividades(atividades) {
    const tabela = document.getElementById('tabelaAtividades');
    if (!tabela) return;

    if (!atividades || atividades.length === 0) {
      tabela.innerHTML = '<p class="estado-vazio">Nenhuma atividade encontrada.</p>';
      return;
    }

    const STATUS_BADGE = {
      'pendente':  'badge--pendente',
      'concluido': 'badge--ativo',
      'cancelado': 'badge--inativo'
    };

    const STATUS_LABEL = {
      'pendente':  'Pendente',
      'concluido': 'Concluído',
      'cancelado': 'Cancelado'
    };

    tabela.innerHTML = atividades.map(function (a) {
      const badgeClass = STATUS_BADGE[a.status] || 'badge--pendente';
      const badgeLabel = STATUS_LABEL[a.status] || esc(a.status);
      return `
        <div class="tabela-row">
          <span class="tabela-row__nome">${esc(a.nome)}</span>
          <span class="tabela-row__data">${formatarDataCurta(a.data)}</span>
          <span class="tabela-row__tipo">${esc(a.tipo)}</span>
          <span class="tabela-row__status"><span class="badge ${badgeClass}">${badgeLabel}</span></span>
        </div>
      `;
    }).join('');
  }

});
