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

  // Ícones SVG por tipo de atividade — cor herdada via currentColor
  const TIPO_ICONE = {
    'Aula':
      '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>',
    'Workshop':
      '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>',
    'Mentoria':
      '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>',
    'Evento':
      '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>'
  };

  const TIPO_CLASSE = {
    'Aula': 'aula', 'Workshop': 'workshop', 'Mentoria': 'mentoria', 'Evento': 'evento'
  };

  function renderProgramas(atividades) {
    const lista    = document.getElementById('programasLista');
    const loading  = document.getElementById('loadingProgramas');
    if (!lista) return;
    if (loading) loading.remove();

    if (!atividades || atividades.length === 0) {
      lista.innerHTML = '<p class="estado-carregando">Nenhuma atividade programada.</p>';
      return;
    }

    lista.innerHTML = atividades.map(function (a) {
      const classe = TIPO_CLASSE[a.tipo] || 'aula';
      const icone  = TIPO_ICONE[a.tipo]  || TIPO_ICONE['Aula'];
      return `
        <div class="programa-item">
          <div class="programa-item__icone programa-item__icone--${classe}">
            ${icone}
          </div>
          <div class="programa-item__info">
            <p class="programa-item__nome">${esc(a.nome)}</p>
            <p class="programa-item__data">${formatarDataMedia(a.data)}</p>
          </div>
          <span class="programa-item__badge programa-item__badge--${classe}">${esc(a.tipo)}</span>
        </div>
      `;
    }).join('');
  }

});
