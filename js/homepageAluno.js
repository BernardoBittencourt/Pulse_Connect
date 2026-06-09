document.addEventListener('DOMContentLoaded', function () {

  const nome = localStorage.getItem('nomeUsuario') || 'Aluno(a)';
  const primeiroNome = nome.split(' ')[0];

  const elNome = document.getElementById('saudacaoNome');
  if (elNome) elNome.textContent = primeiroNome + '!';

  getMockAluno().then(function (aluno) {
    renderBadgePrograma(aluno);
    renderFrequenciaCircle(aluno.frequencia);
    renderAtividades(aluno.proximasAtividades);
  });

  function renderBadgePrograma(aluno) {
    const badge = document.getElementById('badgePrograma');
    if (badge) badge.textContent = aluno.programa + ' — ' + aluno.turma;
  }

  function renderFrequenciaCircle(pct) {
    const elValor = document.getElementById('freqValor');
    if (elValor) elValor.textContent = pct + '%';

    const arc = document.getElementById('freqArc');
    if (!arc) return;

    const raio = 34;
    const circunferencia = 2 * Math.PI * raio;
    const offset = circunferencia * (1 - pct / 100);
    arc.style.strokeDasharray = circunferencia;
    arc.style.strokeDashoffset = offset;
    arc.style.stroke = pct >= 75 ? 'var(--color-accent)' : 'var(--color-warning)';
  }

  function renderAtividades(atividades) {
    const lista = document.getElementById('listaAtividades');
    const loading = document.getElementById('loadingAtividades');
    if (!lista) return;

    if (loading) loading.remove();

    if (!atividades || atividades.length === 0) {
      lista.innerHTML = '<p class="estado-vazio__texto">Nenhuma atividade programada.</p>';
      return;
    }

    const TIPO_ICONE = {
      'Aula':     'M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z',
      'Workshop': 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
      'Mentoria': 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
      'Evento':   'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
    };

    const html = atividades.slice(0, 4).map(function (a) {
      const icone = TIPO_ICONE[a.tipo] || TIPO_ICONE['Aula'];
      const dataFmt = formatarData(a.data);
      return `
        <div class="atividade-item">
          <div class="atividade-item__icone">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="${icone}" />
            </svg>
          </div>
          <div class="atividade-item__info">
            <p class="atividade-item__nome">${a.nome}</p>
            <p class="atividade-item__meta">${a.tipo} &bull; ${dataFmt}</p>
          </div>
          <span class="badge badge--pendente">${a.status}</span>
        </div>
      `;
    }).join('');

    lista.innerHTML = html;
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
