// Lista de aulas carregada da API (GET /programas/:id/aulas) no carregamento da página.
// Começa vazia e é preenchida por carregarAulas(); nenhuma lista fixa permanece no código.
let aulas = [];

// Fallback usado apenas quando a API de aulas falha ou não retorna dados,
// para que a tela de frequência continue funcional sem quebrar (critério 4).
const AULAS_FALLBACK = [
  { id: 1, nome: 'Aula 01', data: '', status: null },
  { id: 2, nome: 'Aula 02', data: '', status: null },
  { id: 3, nome: 'Aula 03', data: '', status: null },
  { id: 4, nome: 'Aula 04', data: '', status: null },
  { id: 5, nome: 'Aula 05', data: '', status: null },
  { id: 6, nome: 'Aula 06', data: '', status: null },
  { id: 7, nome: 'Aula 07', data: '', status: null },
  { id: 8, nome: 'Aula 08', data: '', status: null },
];

// Formata uma data ISO/YYYY-MM-DD para DD/MM/YYYY; devolve '' se vazia ou inválida.
function formatarDataAula(valor) {
  if (!valor) return '';
  const partes = String(valor).split('T')[0].split('-');
  if (partes.length !== 3) return String(valor);
  return partes[2] + '/' + partes[1] + '/' + partes[0];
}

// Busca as aulas do programa via GET /programas/:id/aulas e normaliza cada item
// para o formato interno { id, nome, data, status }. Em qualquer erro (rede,
// HTTP, resposta vazia ou idPrograma ausente) cai no fallback de 8 aulas genéricas.
async function carregarAulas(idPrograma) {
  if (!idPrograma) return AULAS_FALLBACK.map(function (a) { return Object.assign({}, a); });

  try {
    const resposta = await fetch('/programas/' + idPrograma + '/aulas');
    if (!resposta.ok) throw new Error('HTTP ' + resposta.status);

    const dados = await resposta.json();
    const lista = Array.isArray(dados) ? dados : (Array.isArray(dados.aulas) ? dados.aulas : []);
    if (lista.length === 0) throw new Error('Sem aulas retornadas');

    return lista.map(function (a, i) {
      return {
        id: a.id_aula != null ? a.id_aula : (a.id != null ? a.id : i + 1),
        nome: a.nome || a.titulo || ('Aula ' + String(i + 1).padStart(2, '0')),
        data: formatarDataAula(a.data || a.data_aula),
        status: null,
      };
    });
  } catch (err) {
    // API indisponível ou resposta inesperada — usa o fallback para não quebrar a página.
    return AULAS_FALLBACK.map(function (a) { return Object.assign({}, a); });
  }
}

const listaAulas       = document.getElementById('listaAulas');
const percentualFreq   = document.getElementById('percentualFreq');
const barraFreq        = document.getElementById('barraFreq');
const totalRegistradas = document.getElementById('totalRegistradas');
const totalAulas       = document.getElementById('totalAulas');

// Lê o ID do aluno da URL (?id=X) para carregar e salvar frequências corretas
const urlParams = new URLSearchParams(window.location.search);
const idAluno   = urlParams.get('id');

// Recalcula e exibe o percentual de presença com base nos status atuais das aulas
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

// Renderiza a lista de aulas com os botões de presença/ausência e chama atualizarPercentual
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

// Alterna o status de presença de uma aula; clicar no mesmo botão novamente limpa o status
function registrar(idAula, novoStatus) {
  const aula = aulas.find(function (a) { return a.id === idAula; });
  if (!aula) return;
  aula.status = (aula.status === novoStatus) ? null : novoStatus;
  renderizarAulas();
}

document.addEventListener('DOMContentLoaded', function () {

  const nome = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nome;

  const fotoCoord = localStorage.getItem('fotoCoord');
  if (fotoCoord) {
    const av = document.querySelector('.sidebar__avatar');
    if (av) av.src = fotoCoord;
  }

  // Corrige o link "Voltar ao Perfil" com o ID real do aluno vindo da URL
  const linkVoltar = document.getElementById('linkVoltarPerfil');
  if (linkVoltar && idAluno) {
    linkVoltar.href = 'perfilAluno.html?id=' + idAluno;
  }

  configurarBtnSalvar();

  // Sem ID de aluno na URL não há como carregar/salvar frequências reais:
  // carrega as aulas (fallback) apenas para a tela não ficar vazia.
  if (!idAluno) {
    carregarAulas(null).then(function (lista) {
      aulas = lista;
      renderizarAulas();
    });
    return;
  }

  // Fluxo principal: descobre o programa do aluno, carrega as aulas desse
  // programa via API e aplica os registros de frequência já salvos.
  inicializarFrequencia();
});

// Orquestra o carregamento da tela de frequência para um aluno:
// 1) busca o aluno (nome + programa_ingresso) para o subtítulo e o id do programa;
// 2) resolve o id do programa; 3) carrega as aulas via API (com fallback);
// 4) aplica os registros de frequência já salvos antes de renderizar.
async function inicializarFrequencia() {
  let nomeAluno = 'Aluno(a)';
  let programaNome = '';

  // 1) Dados do aluno via GET /alunos/:id/portal
  try {
    const r = await fetch('/alunos/' + idAluno + '/portal');
    if (r.ok) {
      const dados = await r.json();
      if (dados) {
        nomeAluno = dados.usuario ? dados.usuario.nome : nomeAluno;
        programaNome = dados.programa_ingresso || '';
      }
    }
  } catch (e) { /* segue com valores padrão */ }

  const subtitulo = document.getElementById('subtituloFrequencia');
  if (subtitulo) {
    subtitulo.textContent = 'Aluno(a): ' + nomeAluno + (programaNome ? ' — ' + programaNome : '');
  }

  // 2) Resolve o id do programa do aluno a partir do nome (programa_ingresso)
  const idPrograma = await descobrirIdPrograma(programaNome);

  // 3) Carrega as aulas do programa (carregarAulas já trata erros com fallback)
  aulas = await carregarAulas(idPrograma);

  // 4) Aplica os registros de frequência já salvos no banco
  try {
    const r = await fetch('/frequencia?id_aluno=' + idAluno);
    if (r.ok) {
      const registros = await r.json();
      // registros = [{ id_aula: N, status: 'presente'|'ausente' }, ...]
      registros.forEach(function (reg) {
        const aula = aulas.find(function (a) { return a.id === reg.id_aula; });
        if (aula) aula.status = reg.status;
      });
    }
  } catch (e) { /* sem registros salvos — renderiza mesmo assim */ }

  renderizarAulas();
}

// Busca GET /programas e retorna o id do programa cujo título/nome casa com
// programaNome (programa_ingresso do aluno). Retorna null se não encontrar —
// nesse caso carregarAulas usa o fallback de 8 aulas genéricas.
async function descobrirIdPrograma(programaNome) {
  if (!programaNome) return null;
  try {
    const r = await fetch('/programas');
    if (!r.ok) return null;
    const programas = await r.json();
    if (!Array.isArray(programas)) return null;

    const alvo = programaNome.trim().toLowerCase();
    const achado = programas.find(function (p) {
      const nome = String(p.titulo || p.nome || '').trim().toLowerCase();
      return nome && (nome === alvo || nome.includes(alvo) || alvo.includes(nome));
    });
    if (!achado) return null;
    return achado.id_programa != null ? achado.id_programa
         : (achado.id != null ? achado.id : null);
  } catch (e) {
    return null;
  }
}

// Configura o botão "Salvar Frequência" para persistir os registros no banco via POST /frequencia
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

// Remove a sessão do coordenador e redireciona para o login; preserva a foto local
function logout() {
  if (confirm('Deseja realmente sair?')) {
    const foto = localStorage.getItem('fotoCoord');
    localStorage.clear();
    if (foto) localStorage.setItem('fotoCoord', foto);
    window.location.href = '../index.html';
  }
}
