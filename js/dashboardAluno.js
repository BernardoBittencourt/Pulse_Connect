document.addEventListener('DOMContentLoaded', function () {

  getMockAluno().then(function (aluno) {
    renderProgramaBars(aluno.softSkills);
    renderTabelaAtividades(aluno.proximasAtividades);
  });

  /* ---- Barras de programas (usa softSkills, escala 1-5 → %) ---- */
  function renderProgramaBars(skills) {
    const container = document.getElementById('programaBars');
    if (!container) return;

    container.innerHTML = skills.map(function (s) {
      const pct = Math.round((s.valor / 5) * 100);
      return `
        <div class="prog-row">
          <span class="prog-row__label">${s.nome}</span>
          <div class="prog-row__track">
            <div class="prog-row__fill" style="width:${pct}%;"></div>
          </div>
          <span class="prog-row__pct">${pct}%</span>
        </div>
      `;
    }).join('');
  }

  /* ---- Tabela de próximas atividades ---- */
  function renderTabelaAtividades(atividades) {
    const tabela = document.getElementById('tabelaAtividades');
    if (!tabela) return;

    if (!atividades || atividades.length === 0) {
      tabela.innerHTML = '<p class="estado-vazio">Nenhuma atividade programada.</p>';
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
      const dataFmt = formatarData(a.data);
      const badgeClass = STATUS_BADGE[a.status] || 'badge--pendente';
      const badgeLabel = STATUS_LABEL[a.status] || a.status;
      return `
        <div class="tabela-row">
          <span class="tabela-row__nome">${a.nome}</span>
          <span class="tabela-row__data">${dataFmt}</span>
          <span class="tabela-row__tipo">${a.tipo}</span>
          <span class="tabela-row__status"><span class="badge ${badgeClass}">${badgeLabel}</span></span>
        </div>
      `;
    }).join('');
  }

  function formatarData(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.removeItem('nomeUsuario');
    localStorage.removeItem('perfilUsuario');
    localStorage.removeItem('idAluno');
    window.location.href = '../index.html';
  }
}
