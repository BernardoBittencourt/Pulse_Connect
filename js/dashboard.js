document.addEventListener('DOMContentLoaded', function() {

  const fotoCoord = localStorage.getItem('fotoCoord');
  if (fotoCoord) {
    const av = document.querySelector('.sidebar__avatar');
    if (av) av.src = fotoCoord;
  }

  const nomeUsuario = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord   = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nomeUsuario;

  // =============================================
  // INDICADORES DE IMPACTO
  // =============================================
  async function carregarIndicadores() {
    try {
      const response = await fetch('/dashboard');
      if (!response.ok) throw new Error('Erro ' + response.status);
      const data = await response.json();

      const elConectados    = document.getElementById('valConectados');
      const elCapacitados   = document.getElementById('valCapacitados');
      const elTransformados = document.getElementById('valTransformados');
      const elMentores      = document.getElementById('valMentores');

      if (elConectados)    elConectados.textContent    = data.total_conectados   ?? 0;
      if (elCapacitados)   elCapacitados.textContent   = data.total_capacitados  ?? 0;
      if (elTransformados) elTransformados.textContent = data.total_transformados ?? 0;
      if (elMentores)      elMentores.textContent      = '—';

      renderizarPizza(data);
      renderizarBarras(data.concluintes_por_programa ?? []);
    } catch (error) {
      console.error('Erro ao carregar indicadores:', error);
    }
  }

  function renderizarPizza(data) {
    const ctx = document.getElementById('graficoPizza');
    if (!ctx) return;

    const labels  = ['Conectados', 'Capacitados', 'Transformados'];
    const valores  = [
      data.total_conectados   ?? 0,
      data.total_capacitados  ?? 0,
      data.total_transformados ?? 0
    ];

    if (valores.every(function(v) { return v === 0; })) {
      ctx.parentElement.innerHTML = '<p style="color:var(--color-text-support);font-size:14px;text-align:center;margin:auto;">Nenhum aluno cadastrado.</p>';
      return;
    }

    new Chart(ctx.getContext('2d'), {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: valores,
          backgroundColor: ['#003870', '#25B057', '#F59E0B'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { family: 'Poppins', size: 12, weight: '500' }, padding: 20 }
          }
        }
      }
    });
  }

  function renderizarBarras(concluintes) {
    const wrapper = document.getElementById('graficoBarrasWrapper');
    const ctx     = document.getElementById('graficoBarras');
    if (!ctx || !wrapper) return;

    if (!concluintes || concluintes.length === 0) {
      wrapper.innerHTML = '<p style="color:var(--color-text-support);font-size:14px;text-align:center;margin:auto;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);">Nenhum programa concluído ainda.</p>';
      return;
    }

    new Chart(ctx.getContext('2d'), {
      type: 'bar',
      data: {
        labels: concluintes.map(function(p) { return p.nome_programa; }),
        datasets: [{
          label: 'Alunos Concluintes',
          data: concluintes.map(function(p) { return p.total_concluintes; }),
          backgroundColor: '#25B057',
          borderRadius: 4,
          barThickness: 50
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { family: 'Poppins', size: 11 } } },
          x: { grid: { display: false }, ticks: { font: { family: 'Poppins', size: 11 } } }
        }
      }
    });
  }

  // =============================================
  // TABELA DE EVASÃO — ordenada por frequência ASC
  // =============================================
  async function carregarTabelaEvasao() {
    const tbody = document.getElementById('tabelaEvasao');
    if (!tbody) return;

    try {
      const response = await fetch('/alunos');
      if (!response.ok) throw new Error('Erro ' + response.status);
      const alunos = await response.json();

      if (!alunos || alunos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--color-text-support);padding:20px;">Nenhum aluno ativo cadastrado.</td></tr>';
        return;
      }

      // Busca frequência de todos em paralelo
      const frequencias = await Promise.all(
        alunos.map(function(a) {
          return fetch('/frequencia?id_aluno=' + a.id_usuario)
            .then(function(r) { return r.ok ? r.json() : []; })
            .catch(function() { return []; });
        })
      );

      // Monta objetos com percentual calculado para ordenação
      var linhas = alunos.map(function(a, i) {
        var nome      = a.usuario ? a.usuario.nome : '—';
        var prog      = a.programa_ingresso || '—';
        var ini       = nome.split(' ').map(function(p) { return p[0]; }).slice(0, 2).join('').toUpperCase();
        var registros = Array.isArray(frequencias[i]) ? frequencias[i] : [];
        var total     = registros.length;
        var presentes = registros.filter(function(r) { return r.status === 'presente'; }).length;
        var pct       = total > 0 ? Math.round((presentes / total) * 100) : null;
        return { nome: nome, prog: prog, ini: ini, pct: pct };
      });

      // Ordena: menor % primeiro; sem registro (null) por último
      linhas.sort(function(a, b) {
        if (a.pct === null && b.pct === null) return 0;
        if (a.pct === null) return 1;
        if (b.pct === null) return -1;
        return a.pct - b.pct;
      });

      tbody.innerHTML = linhas.map(function(l) {
        var freqTexto, freqCor, priorizacao;

        if (l.pct === null) {
          freqTexto   = 'Sem registro';
          freqCor     = 'var(--color-text-support)';
          priorizacao = '<span class="badge badge--pendente">Em acompanhamento</span>';
        } else if (l.pct < 50) {
          freqTexto   = l.pct + '%';
          freqCor     = 'var(--color-danger)';
          priorizacao = '<span class="badge badge--inativo">Risco de evasão</span>';
        } else if (l.pct < 75) {
          freqTexto   = l.pct + '%';
          freqCor     = 'var(--color-warning)';
          priorizacao = '<span class="badge badge--pendente">Atenção</span>';
        } else {
          freqTexto   = l.pct + '%';
          freqCor     = 'var(--color-accent)';
          priorizacao = '<span class="badge badge--ativo">Regular</span>';
        }

        return '<tr>' +
          '<td><div class="aluno-info-cell"><div class="aluno-avatar-mini">' + l.ini + '</div><span>' + l.nome + '</span></div></td>' +
          '<td>' + l.prog + '</td>' +
          '<td><span class="freq-valor" style="color:' + freqCor + ';font-weight:600">' + freqTexto + '</span></td>' +
          '<td>' + priorizacao + '</td>' +
        '</tr>';
      }).join('');

    } catch (err) {
      console.error('Erro ao carregar tabela de evasão:', err);
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--color-danger);padding:16px;">Erro ao carregar dados do banco.</td></tr>';
    }
  }

  carregarIndicadores();
  carregarTabelaEvasao();

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    const foto = localStorage.getItem('fotoCoord');
    localStorage.clear();
    if (foto) localStorage.setItem('fotoCoord', foto);
    window.location.href = '../index.html';
  }
}
