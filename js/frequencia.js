// Aulas fixas (fonte local até existir tabela de aulas no banco)
const aulas = [
  { id: 1, nome: 'Aula 01 — Introdução à Tecnologia',  data: '05/02/2025', status: null },
  { id: 2, nome: 'Aula 02 — Lógica de Programação',    data: '12/02/2025', status: null },
  { id: 3, nome: 'Aula 03 — HTML e CSS Básico',        data: '19/02/2025', status: null },
  { id: 4, nome: 'Aula 04 — JavaScript Fundamentos',   data: '26/02/2025', status: null },
  { id: 5, nome: 'Aula 05 — Projeto Prático I',        data: '05/03/2025', status: null },
  { id: 6, nome: 'Aula 06 — Banco de Dados',           data: '12/03/2025', status: null },
  { id: 7, nome: 'Aula 07 — APIs e Integração',        data: '19/03/2025', status: null },
  { id: 8, nome: 'Aula 08 — Projeto Final',            data: '26/03/2025', status: null },
];

const listaAulas       = document.getElementById('listaAulas');
const percentualFreq   = document.getElementById('percentualFreq');
const barraFreq        = document.getElementById('barraFreq');
const totalRegistradas = document.getElementById('totalRegistradas');
const totalAulas       = document.getElementById('totalAulas');

// Lê o ID do aluno da URL (?id=X)
const urlParams = new URLSearchParams(window.location.search);
const idAluno   = urlParams.get('id');

// =============================================
// FUNÇÃO: Calcula e atualiza o percentual
// =============================================
function atualizarPercentual() {
  const registradas = aulas.filter(function (a) { return a.status !== null; }).length;
  const presentes   = aulas.filter(function (a) { return a.status === 'presente'; }).length;
  const percentual  = registradas > 0 ? Math.round((presentes / registradas) * 100) : 0;

  if (percentualFreq)   percentualFreq.textContent   = percentual + '%';
  if (barraFreq)        barraFreq.style.width         = percentual + '%';
  if (totalRegistradas) totalRegistradas.textContent  = registradas;
  if (totalAulas)       totalAulas.textContent        = aulas.length;

  if (barraFreq) {
    if (percentual >= 75)      barraFreq.style.background = '#25B057';
    else if (percentual >= 50) barraFreq.style.background = '#F59E0B';
    else                       barraFreq.style.background = '#DC2626';
  }
}

// =============================================
// FUNÇÃO: Renderiza a lista de aulas
// =============================================
function renderizarAulas() {
  if (!listaAulas) return;
  listaAulas.innerHTML = '';

  aulas.forEach(function (aula) {
    const item = document.createElement('div');
    item.className = 'aula-item' + (aula.status ? ' aula-item--' + aula.status : '');
    item.id = 'aula-' + aula.id;

    item.innerHTML =
      '<div class="aula-info">' +
        '<p class="aula-info__nome">' + aula.nome + '</p>' +
        '<p class="aula-info__data">' + aula.data + '</p>' +
      '</div>' +
      '<div class="aula-botoes">' +
        '<button class="btn-presenca ' + (aula.status === 'presente' ? 'ativo' : '') + '" ' +
          'onclick="registrar(' + aula.id + ', \'presente\')">✓ Presente</button>' +
        '<button class="btn-ausencia ' + (aula.status === 'ausente' ? 'ativo' : '') + '" ' +
          'onclick="registrar(' + aula.id + ', \'ausente\')">✗ Ausente</button>' +
      '</div>';

    listaAulas.appendChild(item);
  });

  atualizarPercentual();
}

// =============================================
// FUNÇÃO: Registra presença ou ausência (local)
// =============================================
function registrar(idAula, novoStatus) {
  const aula = aulas.find(function (a) { return a.id === idAula; });
  if (!aula) return;
  aula.status = (aula.status === novoStatus) ? null : novoStatus;
  renderizarAulas();
}

// =============================================
// INICIALIZAÇÃO
// =============================================
document.addEventListener('DOMContentLoaded', function () {

  // Sidebar
  const nome = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nome;

  const fotoCoord = localStorage.getItem('fotoCoord');
  if (fotoCoord) {
    const av = document.querySelector('.sidebar__avatar');
    if (av) av.src = fotoCoord;
  }

  // Corrige link "Voltar ao Perfil" com o ID real do aluno
  const linkVoltar = document.getElementById('linkVoltarPerfil');
  if (linkVoltar && idAluno) {
    linkVoltar.href = 'perfilAluno.html?id=' + idAluno;
  }

  if (!idAluno) {
    renderizarAulas();
    configurarBtnSalvar();
    return;
  }

  // Carrega nome do aluno para o subtítulo
  fetch('/alunos/' + idAluno + '/portal')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (dados) {
      if (!dados) return;
      const subtitulo = document.getElementById('subtituloFrequencia');
      if (subtitulo) {
        const nome = dados.usuario ? dados.usuario.nome : 'Aluno(a)';
        const prog = dados.programa_ingresso ? ' — ' + dados.programa_ingresso : '';
        subtitulo.textContent = 'Aluno(a): ' + nome + prog;
      }
    })
    .catch(function () {});

  // Carrega frequência já salva no banco
  fetch('/frequencia?id_aluno=' + idAluno)
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (registros) {
      // registros = [{ id_aula: N, status: 'presente'|'ausente' }, ...]
      registros.forEach(function (reg) {
        const aula = aulas.find(function (a) { return a.id === reg.id_aula; });
        if (aula) aula.status = reg.status;
      });
      renderizarAulas();
    })
    .catch(function () {
      // Tabela ainda não existe ou outro erro — renderiza sem dados salvos
      renderizarAulas();
    });

  configurarBtnSalvar();
});

// =============================================
// BOTÃO SALVAR — persiste no banco via API
// =============================================
function configurarBtnSalvar() {
  const btn = document.getElementById('btnSalvar');
  if (!btn) return;

  btn.addEventListener('click', function () {
    if (!idAluno) {
      alert('Não foi possível identificar o aluno. Acesse esta página a partir do perfil do aluno.');
      return;
    }

    const registros = aulas
      .filter(function (a) { return a.status !== null; })
      .map(function (a) { return { id: a.id, status: a.status }; });

    if (registros.length === 0) {
      alert('Marque pelo menos uma aula antes de salvar.');
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Salvando...';

    fetch('/frequencia', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_aluno: Number(idAluno), registros: registros })
    })
      .then(function (r) {
        if (!r.ok) {
          return r.json().then(function (body) {
            throw new Error(body.error || body.message || 'Erro ' + r.status);
          });
        }
        alert('Frequência salva com sucesso!');
      })
      .catch(function (err) {
        alert('Não foi possível salvar a frequência: ' + err.message);
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = 'Salvar Frequência';
      });
  });
}

function logout() {
  if (confirm('Deseja realmente sair?')) {
    const foto = localStorage.getItem('fotoCoord');
    localStorage.clear();
    if (foto) localStorage.setItem('fotoCoord', foto);
    window.location.href = '../index.html';
  }
}
