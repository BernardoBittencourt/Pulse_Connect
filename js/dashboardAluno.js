document.addEventListener('DOMContentLoaded', function () {

  getMockAluno().then(function (aluno) {
    renderKPIs(aluno);
    renderSoftSkills(aluno.softSkills);
    renderHardSkillsChart(aluno.hardSkills);
    renderEtapa(aluno);
    renderTabelaAtividades(aluno.proximasAtividades);
  });

  /* ---- KPI Cards ---- */
  function renderKPIs(aluno) {
    setText('kpiFreq', aluno.frequencia + '%');
    setText('kpiAulas', aluno.aulasPresentes + '/' + aluno.totalAulas);
    setText('kpiEventos', aluno.eventos);
    setText('kpiMentorias', aluno.mentorias);
  }

  /* ---- Soft Skills ---- */
  function renderSoftSkills(skills) {
    const container = document.getElementById('softSkillsList');
    if (!container) return;

    container.innerHTML = skills.map(function (s) {
      const pct = (s.valor / 5) * 100;
      const cor = pct >= 80 ? 'var(--color-accent)' : pct >= 60 ? 'var(--color-primary)' : 'var(--color-warning)';
      return `
        <div class="skill-row">
          <div class="skill-row__header">
            <span class="skill-row__nome">${s.nome}</span>
            <span class="skill-row__valor">${s.valor}<small>/5</small></span>
          </div>
          <div class="skill-bar">
            <div class="skill-bar__fill" style="width:${pct}%; background:${cor};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  /* ---- Hard Skills Chart (Chart.js — barras horizontais) ---- */
  function renderHardSkillsChart(skills) {
    const canvas = document.getElementById('hardSkillsChart');
    if (!canvas) return;

    const labels = skills.map(function (s) { return s.nome; });
    const valores = skills.map(function (s) { return s.valor; });

    new Chart(canvas, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Progresso (%)',
          data: valores,
          backgroundColor: 'rgba(0, 56, 112, 0.80)',
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) { return ctx.parsed.x + '%'; }
            }
          }
        },
        scales: {
          x: {
            min: 0,
            max: 100,
            ticks: {
              callback: function (v) { return v + '%'; },
              font: { family: 'Poppins', size: 11 }
            },
            grid: { color: 'rgba(0,0,0,0.06)' }
          },
          y: {
            ticks: { font: { family: 'Poppins', size: 12 } },
            grid: { display: false }
          }
        }
      }
    });
  }

  /* ---- Etapa no programa ---- */
  const ETAPAS = ['Início', 'Em andamento', 'Avançado', 'Concluído'];

  function renderEtapa(aluno) {
    setText('etapaNome', aluno.programa + ' — ' + aluno.turma);
    const container = document.getElementById('etapaSteps');
    if (!container) return;

    const etapaAtual = aluno.etapaPrograma;
    const idxAtual = ETAPAS.indexOf(etapaAtual);

    container.innerHTML = ETAPAS.map(function (e, i) {
      const concluida = i < idxAtual;
      const atual = i === idxAtual;
      return `
        <div class="etapa-step ${concluida ? 'etapa-step--ok' : ''} ${atual ? 'etapa-step--atual' : ''}">
          <div class="etapa-step__bolinha">${concluida ? '✓' : i + 1}</div>
          <span class="etapa-step__label">${e}</span>
        </div>
        ${i < ETAPAS.length - 1 ? '<div class="etapa-step__linha ' + (concluida ? 'etapa-step__linha--ok' : '') + '"></div>' : ''}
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

    const linhas = atividades.map(function (a) {
      const dataFmt = formatarData(a.data);
      const badgeClass = a.status === 'concluido' ? 'badge--ativo' : 'badge--pendente';
      return `
        <div class="tabela-row">
          <span class="tabela-row__nome">${a.nome}</span>
          <span class="tabela-row__tipo badge" style="background:rgba(0,56,112,0.1);color:var(--color-primary);">${a.tipo}</span>
          <span class="tabela-row__data">${dataFmt}</span>
          <span class="badge ${badgeClass}">${a.status}</span>
        </div>
      `;
    }).join('');

    tabela.innerHTML = linhas;
  }

  /* ---- Helpers ---- */
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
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
