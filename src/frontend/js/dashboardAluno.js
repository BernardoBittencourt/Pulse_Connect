// Dashboard de Desempenho do Aluno.
// Carrega dados reais do backend:
//   GET /alunos/:id/perfil  → avaliações mapeadas como soft skills
//   GET /atividades         → tabela de próximas atividades
// Depende de: auth.js, portalAluno.js (carregados antes)

// Normaliza string para comparação: minúsculas e sem acentos
function normalizar(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

document.addEventListener('DOMContentLoaded', function () {

  const usuario = Auth.getUsuario();
  const idAluno = usuario ? usuario.id_usuario : localStorage.getItem('idAluno');

  let todasAtividades = [];

  carregarPerfil(idAluno);
  carregarAtividades();

  // Filtra a tabela de atividades em tempo real pelo nome ou tipo
  const searchInput = document.getElementById('dashSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const q = normalizar(this.value.trim());
      renderTabelaAtividades(
        q
          ? todasAtividades.filter(a =>
              normalizar(a.nome).includes(q) || normalizar(a.tipo).includes(q))
          : todasAtividades,
      );
    });
  }

  // Busca as avaliações do aluno via GET /alunos/:id/perfil e renderiza as barras de soft skills
  async function carregarPerfil(id) {
    const container = document.getElementById('programaBars');
    if (!container) return;

    if (!id) {
      renderProgramaBars([]);
      return;
    }

    container.innerHTML = '<p class="estado-carregando">Carregando...</p>';

    try {
      const perfil = await Auth.fetch('/alunos/' + id + '/perfil');
      if (!perfil) return;

      // Avaliações retornam { nota, indicador } → mapeamos para { nome, valor }
      const softSkills = (perfil.avaliacoes || [])
        .filter(a => a.indicador && a.nota !== null && a.nota !== undefined)
        .map(a => ({ nome: a.indicador, valor: Number(a.nota) || 0 }));

      renderProgramaBars(softSkills);
    } catch (err) {
      container.innerHTML = '<p class="estado-vazio">Não foi possível carregar as avaliações.</p>';
      console.error('Erro ao carregar perfil:', err);
    }
  }

  // Busca as próximas atividades via GET /atividades e popula a tabela
  async function carregarAtividades() {
    const tabela = document.getElementById('tabelaAtividades');
    if (!tabela) return;

    tabela.innerHTML = '<p class="estado-carregando">Carregando...</p>';

    try {
      const dados = await Auth.fetch('/atividades');

      todasAtividades = (dados || []).map(a => ({
        nome:   a.nome   || a.titulo      || 'Atividade',
        data:   a.data   || a.data_inicio || '',
        tipo:   a.tipo   || 'Aula',
        status: a.status || 'pendente',
      }));

      renderTabelaAtividades(todasAtividades);
    } catch (err) {
      tabela.innerHTML = '<p class="estado-vazio">Não foi possível carregar as atividades.</p>';
      console.error('Erro ao carregar atividades:', err);
    }
  }

  // Renderiza as barras de progresso das soft skills normalizando a nota para escala 0-100%
  function renderProgramaBars(skills) {
    const container = document.getElementById('programaBars');
    if (!container) return;

    if (!skills || skills.length === 0) {
      container.innerHTML = '<p class="estado-vazio">Nenhuma avaliação registrada.</p>';
      return;
    }

    container.innerHTML = skills.map(s => {
      const pct = Math.round((Math.min(s.valor, 5) / 5) * 100);
      return (
        '<div class="prog-row">' +
          '<span class="prog-row__label">' + esc(s.nome) + '</span>' +
          '<div class="prog-row__track" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(s.nome) + '">' +
            '<div class="prog-row__fill" style="width:' + pct + '%;"></div>' +
          '</div>' +
          '<span class="prog-row__pct">' + pct + '%</span>' +
        '</div>'
      );
    }).join('');
  }

  // Renderiza as linhas da tabela de atividades com badge de status por cor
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
      'cancelado': 'badge--inativo',
    };

    const STATUS_LABEL = {
      'pendente':  'Pendente',
      'concluido': 'Concluído',
      'cancelado': 'Cancelado',
    };

    tabela.innerHTML = atividades.map(a => {
      const badgeClass = STATUS_BADGE[a.status] || 'badge--pendente';
      const badgeLabel = STATUS_LABEL[a.status] || esc(a.status);
      return (
        '<div class="tabela-row">' +
          '<span class="tabela-row__nome">' + esc(a.nome) + '</span>' +
          '<span class="tabela-row__data">' + formatarDataCurta(a.data) + '</span>' +
          '<span class="tabela-row__tipo">' + esc(a.tipo) + '</span>' +
          '<span class="tabela-row__status"><span class="badge ' + badgeClass + '">' + badgeLabel + '</span></span>' +
        '</div>'
      );
    }).join('');
  }

});
