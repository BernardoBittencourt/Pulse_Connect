document.addEventListener('DOMContentLoaded', function () {

  const nome = localStorage.getItem('nomeUsuario') || 'Aluno(a)';
  const primeiroNome = nome.split(' ')[0];

  const elSaudacao = document.getElementById('heroSaudacao');
  if (elSaudacao) elSaudacao.textContent = 'Olá, ' + primeiroNome + '. Bom te ver por aqui.';

  getMockAluno().then(function (aluno) {
    const badge = document.getElementById('heroBadge');
    if (badge) badge.textContent = aluno.programa.toUpperCase() + ' - ' + aluno.turma.toUpperCase();

    renderProgramas(aluno.proximasAtividades);
  });

  function renderProgramas(atividades) {
    const lista = document.getElementById('programasLista');
    const loading = document.getElementById('loadingProgramas');
    if (!lista) return;
    if (loading) loading.remove();

    if (!atividades || atividades.length === 0) {
      lista.innerHTML = '<p class="estado-carregando">Nenhuma atividade programada.</p>';
      return;
    }

    const TIPO_CONFIG = {
      'Aula':     { classe: 'aula',     icone: '📚' },
      'Workshop': { classe: 'workshop', icone: '💡' },
      'Mentoria': { classe: 'mentoria', icone: '🤝' },
      'Evento':   { classe: 'evento',   icone: '📅' }
    };

    const TIPO_BADGE_COR = {
      'Aula':     'background:rgba(0,56,112,0.12);color:var(--color-primary);',
      'Workshop': 'background:rgba(245,158,11,0.15);color:var(--color-warning);',
      'Mentoria': 'background:rgba(37,176,87,0.12);color:var(--color-accent);',
      'Evento':   'background:rgba(220,38,38,0.10);color:var(--color-danger);'
    };

    lista.innerHTML = atividades.map(function (a) {
      const conf = TIPO_CONFIG[a.tipo] || TIPO_CONFIG['Aula'];
      const badgeCor = TIPO_BADGE_COR[a.tipo] || TIPO_BADGE_COR['Aula'];
      const dataFmt = formatarData(a.data);
      return `
        <div class="programa-item">
          <div class="programa-item__icone programa-item__icone--${conf.classe}">
            ${conf.icone}
          </div>
          <div class="programa-item__info">
            <p class="programa-item__nome">${a.nome}</p>
            <p class="programa-item__data">${dataFmt}</p>
          </div>
          <span class="programa-item__badge" style="${badgeCor}">${a.tipo}</span>
        </div>
      `;
    }).join('');
  }

  function formatarData(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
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
