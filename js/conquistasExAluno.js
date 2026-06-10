document.addEventListener('DOMContentLoaded', function () {

  getMockExAluno().then(function (exAluno) {
    renderKPIs(exAluno);
    renderConquistas(exAluno.conquistas);
    renderHistorico(exAluno.historicoPrograma);
  });

  function renderKPIs(exAluno) {
    const kpi = document.getElementById('conquistasKpi');
    if (!kpi) return;
    kpi.innerHTML = `
      <div class="conquista-kpi-card">
        <span class="conquista-kpi__valor">${exAluno.conquistas.length}</span>
        <span class="conquista-kpi__label">Conquistas registradas</span>
      </div>
      <div class="conquista-kpi-card">
        <span class="conquista-kpi__valor">${exAluno.frequencia}%</span>
        <span class="conquista-kpi__label">Frequência no programa</span>
      </div>
      <div class="conquista-kpi-card">
        <span class="conquista-kpi__valor">${exAluno.mentorias}</span>
        <span class="conquista-kpi__label">Mentorias realizadas</span>
      </div>
      <div class="conquista-kpi-card">
        <span class="conquista-kpi__valor">${exAluno.eventos}</span>
        <span class="conquista-kpi__label">Eventos participados</span>
      </div>
    `;
  }

  function renderConquistas(conquistas) {
    const lista = document.getElementById('conquistasLista');
    if (!lista) return;
    if (!conquistas || conquistas.length === 0) {
      lista.innerHTML = '<p style="padding:16px;color:var(--color-text-support);">Nenhuma conquista registrada.</p>';
      return;
    }
    const ordenadas = [...conquistas].sort(function(a,b){ return b.data.localeCompare(a.data); });
    lista.innerHTML = ordenadas.map(function (c) {
      return `
        <div class="conquista-item">
          <div class="conquista-item__data">${formatarData(c.data)}</div>
          <div class="conquista-item__linha"></div>
          <div class="conquista-item__conteudo card">
            <div class="conquista-item__header">
              <h3 class="conquista-item__titulo">${c.titulo}</h3>
              <span class="badge badge--ativo">${c.categoria}</span>
            </div>
            <p class="conquista-item__desc">${c.descricao}</p>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderHistorico(historico) {
    const lista = document.getElementById('historicoLista');
    if (!lista) return;
    if (!historico || historico.length === 0) {
      lista.innerHTML = '<p style="padding:16px;color:var(--color-text-support);">Nenhum histórico disponível.</p>';
      return;
    }
    const STATUS = { 'Concluído': 'badge--ativo', 'Participou': 'badge--ativo', '2º Lugar': 'badge--ativo' };
    lista.innerHTML = historico.map(function (h) {
      const cls = STATUS[h.status] || 'badge--pendente';
      return `
        <div class="historico-item">
          <div>
            <p class="historico-item__nome">${h.nome}</p>
            <p class="historico-item__periodo">${h.periodo}</p>
          </div>
          <span class="badge ${cls}">${h.status}</span>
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
