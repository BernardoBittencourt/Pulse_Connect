document.addEventListener('DOMContentLoaded', function () {

  // Redireciona para o login se não autenticado ou perfil divergente
  if (!Auth.requireAuth('aluno')) return;

  getAluno()
    .then(function (aluno) {
      renderProgramaBars(aluno.softSkills);
      renderTabelaAtividades(aluno.proximasAtividades);
    })
    .catch(function (err) {
      console.error('[dashboardAluno] Erro ao carregar dados:', err);
      const container = document.getElementById('programaBars');
      if (container) {
        container.innerHTML =
          '<p style="color:var(--color-danger);padding:16px;">' +
          'Não foi possível carregar o dashboard. Tente recarregar a página.</p>';
      }
    });

  function renderProgramaBars(skills) {
    const container = document.getElementById('programaBars');
    if (!container) return;

    if (!skills || skills.length === 0) {
      container.innerHTML = '<p style="padding:16px;color:var(--color-text-muted);">Nenhuma avaliação registrada.</p>';
      return;
    }

    container.innerHTML = skills.map(function (s) {
      const pct = Math.round((s.valor / 5) * 100);
      return (
        '<div class="prog-row">' +
          '<span class="prog-row__label">' + s.nome + '</span>' +
          '<div class="prog-row__track">' +
            '<div class="prog-row__fill" style="width:' + pct + '%;"></div>' +
          '</div>' +
          '<span class="prog-row__pct">' + pct + '%</span>' +
        '</div>'
      );
    }).join('');
  }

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
      'cancelado': 'badge--inativo',
    };

    const STATUS_LABEL = {
      'pendente':  'Pendente',
      'concluido': 'Concluído',
      'cancelado': 'Cancelado',
    };

    tabela.innerHTML = atividades.map(function (a) {
      const dataFmt   = formatarData(a.data);
      const badgeClass = STATUS_BADGE[a.status] || 'badge--pendente';
      const badgeLabel = STATUS_LABEL[a.status] || a.status;
      return (
        '<div class="tabela-row">' +
          '<span class="tabela-row__nome">'   + a.nome   + '</span>' +
          '<span class="tabela-row__data">'   + dataFmt  + '</span>' +
          '<span class="tabela-row__tipo">'   + a.tipo   + '</span>' +
          '<span class="tabela-row__status"><span class="badge ' + badgeClass + '">' + badgeLabel + '</span></span>' +
        '</div>'
      );
    }).join('');
  }

  function formatarData(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }

});

function logout() {
  Auth.logout();
}
