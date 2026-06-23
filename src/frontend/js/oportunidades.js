document.addEventListener('DOMContentLoaded', function () {

  let todasOportunidades = [];
  let filtroAtivo = '';

  // Busca oportunidades via GET /oportunidades com os filtros ativos e renderiza os cards
  function carregarOportunidades() {
    const params = new URLSearchParams();
    if (filtroAtivo) params.set('tipo', filtroAtivo);
    const campoBusca = document.getElementById('buscaOport');
    const texto = campoBusca ? campoBusca.value.trim() : '';
    if (texto) params.set('busca', texto);

    fetch('/oportunidades?' + params.toString())
      .then(function (res) {
        if (!res.ok) throw new Error('Erro ao carregar oportunidades');
        return res.json();
      })
      .then(function (oport) {
        todasOportunidades = oport;
        renderOportunidades(todasOportunidades);
        atualizarContador(todasOportunidades.length, todasOportunidades.length);
      })
      .catch(function (err) {
        console.error(err);
        renderOportunidades([]);
      });
  }

  carregarOportunidades();

  // Atualiza o filtro de tipo ativo e recarrega as oportunidades ao clicar em um botão de filtro
  document.querySelectorAll('.oport-filtro').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.oport-filtro').forEach(function (b) { b.classList.remove('ativo'); });
      btn.classList.add('ativo');
      filtroAtivo = btn.dataset.tipo;
      carregarOportunidades();
    });
  });

  // Recarrega as oportunidades a cada caractere digitado no campo de busca por texto
  const campoBusca = document.getElementById('buscaOport');
  if (campoBusca) {
    campoBusca.addEventListener('input', function () { carregarOportunidades(); });
  }

  // Renderiza os cards de oportunidades no grid; exibe estado vazio se a lista estiver vazia
  function renderOportunidades(lista) {
    const grid  = document.getElementById('oportunidadesGrid');
    const vazio = document.getElementById('estadoVazioOport');
    if (!grid) return;

    if (!lista || lista.length === 0) {
      grid.innerHTML = '';
      if (vazio) vazio.style.display = 'flex';
      return;
    }

    if (vazio) vazio.style.display = 'none';

    // Cores de fundo e texto por tipo de oportunidade
    const TIPO_COR = {
      'Vaga':            { bg: 'rgba(0,56,112,0.08)',   cor: 'var(--color-primary)' },
      'Evento':          { bg: 'rgba(37,176,87,0.08)',  cor: 'var(--color-accent)' },
      'Estágio':         { bg: 'rgba(245,158,11,0.08)', cor: 'var(--color-warning)' },
      'Bolsa de Estudo': { bg: 'rgba(139,92,246,0.08)', cor: '#7c3aed' }
    };

    grid.innerHTML = lista.map(function (o) {
      const cores = TIPO_COR[o.tipo] || TIPO_COR['Vaga'];
      const prazoFmt = formatarData(o.prazo);
      return `
        <div class="oport-card card">
          <div class="oport-card__header">
            <span class="oport-card__tipo" style="background:${cores.bg};color:${cores.cor};">${o.tipo}</span>
            ${o.nivel ? `<span class="badge badge--pendente">${o.nivel}</span>` : ''}
          </div>
          <h3 class="oport-card__titulo">${o.titulo}</h3>
          <p class="oport-card__empresa">${o.empresa}</p>
          <p class="oport-card__desc">${o.descricao}</p>
          <div class="oport-card__footer">
            <div class="oport-card__meta">
              <span>
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/></svg>
                ${o.modalidade}
              </span>
              ${o.cidade ? `<span>
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                ${o.cidade}
              </span>` : ''}
              <span>
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                Até ${prazoFmt}
              </span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Atualiza o texto do contador de resultados exibidos
  function atualizarContador(filtrado, total) {
    const el = document.getElementById('contadorOport');
    if (el) el.textContent = `${filtrado} de ${total} oportunidades`;
  }

  // Formata data ISO para o padrão brasileiro (ex.: "20/jun./2026")
  function formatarData(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  }
});

// Remove a sessão do usuário e redireciona para o login
function logout() {
  if (confirm('Deseja realmente sair?')) {
    ['pulsemais_token', 'pulsemais_usuario', 'nomeUsuario', 'perfilUsuario', 'idAluno', 'usuarioId', 'emailUsuario']
      .forEach(function (k) { localStorage.removeItem(k); });
    window.location.href = '../index.html';
  }
}
