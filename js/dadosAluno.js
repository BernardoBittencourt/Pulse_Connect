document.addEventListener('DOMContentLoaded', function () {

  // =============================================
  // SIDEBAR — nome do mentor
  // =============================================
  const sessao = (typeof Auth !== 'undefined') ? Auth.getUsuario() : null;
  const nomeMentor = sessao ? sessao.nome : (localStorage.getItem('nomeUsuario') || 'Mentor');
  const sidebarNome = document.getElementById('sidebarNome');
  if (sidebarNome) sidebarNome.textContent = nomeMentor;

  // =============================================
  // PARÂMETROS DA URL
  // =============================================
  const params   = new URLSearchParams(window.location.search);
  const idAluno  = params.get('id');

  if (!idAluno) {
    window.location.href = 'alunosAssociados.html';
    return;
  }

  // =============================================
  // ELEMENTOS DO DOM
  // =============================================
  const tituloPagina    = document.getElementById('tituloPagina');
  const campoNome       = document.getElementById('campoNome');
  const campoEmail      = document.getElementById('campoEmail');
  const campoPrograma   = document.getElementById('campoPrograma');
  const campoTelefone   = document.getElementById('campoTelefone');
  const listaHistorico  = document.getElementById('listaHistorico');

  // Modal novo relatório
  const modalNovo        = document.getElementById('modalNovoRelatorio');
  const btnNovoRelatorio = document.getElementById('btnNovoRelatorio');
  const btnFecharModal   = document.getElementById('btnFecharModal');
  const btnCancelarModal = document.getElementById('btnCancelarModal');
  const formNovo         = document.getElementById('formNovoRelatorio');
  const campoAlunoModal  = document.getElementById('campoAlunoModal');

  // Modal ver relatório
  const modalVer           = document.getElementById('modalVerRelatorio');
  const btnFecharVerModal  = document.getElementById('btnFecharVerModal');
  const btnFecharVerRel    = document.getElementById('btnFecharVerRelatorio');

  let nomeAlunoAtual = '';


  // =============================================
  // CARREGAR DADOS DO ALUNO
  // =============================================
  async function carregarDadosAluno() {
    try {
      const res = await fetch(`/alunos/${idAluno}/perfil`);
      if (!res.ok) throw new Error(`Erro ${res.status}`);

      const dados = await res.json();

      // Tenta extrair os dados — a API pode retornar aninhado ou flat
      const aluno = dados.usuario || dados;
      nomeAlunoAtual = aluno.nome || '—';

      if (tituloPagina)  tituloPagina.textContent  = nomeAlunoAtual;
      if (campoNome)     campoNome.textContent      = nomeAlunoAtual;
      if (campoEmail)    campoEmail.textContent     = aluno.email      || '—';
      if (campoPrograma) campoPrograma.textContent  = dados.programa_ingresso || aluno.programa || '—';
      if (campoTelefone) campoTelefone.textContent  = aluno.telefone   || '—';

      if (campoAlunoModal) campoAlunoModal.value = nomeAlunoAtual;

    } catch (err) {
      console.error('Erro ao carregar dados do aluno:', err);
      if (campoNome) campoNome.textContent = 'Não foi possível carregar os dados.';
    }
  }

  // =============================================
  // CARREGAR HISTÓRICO DE MENTORIAS
  // =============================================
  async function carregarHistorico() {
    try {
      const idMentor = localStorage.getItem('idUsuario') || null;
      const endpoint = `/mentorias?id_aluno=${idAluno}`;

      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`Erro ${res.status}`);

      const mentorias = await res.json();
      renderizarHistorico(mentorias);

    } catch (err) {
      console.error('Erro ao carregar histórico:', err);
      renderizarHistorico([]);
    }
  }

  // =============================================
  // RENDERIZAR LINHAS DO HISTÓRICO
  // =============================================
  function renderizarHistorico(lista) {
    if (!lista || lista.length === 0) {
      listaHistorico.innerHTML = `
        <tr>
          <td colspan="3" class="historico-vazio">
            Nenhuma mentoria registrada ainda.
          </td>
        </tr>`;
      return;
    }

    listaHistorico.innerHTML = lista.map(m => {
      const data  = m.data ? new Date(m.data).toLocaleDateString('pt-BR') : '—';
      const tema  = m.tema || '—';
      const id    = m.id_mentoria;
      return `
        <tr>
          <td>${data}</td>
          <td>${tema}</td>
          <td>
            <div class="td-acoes">
              <button class="btn-acao" onclick="verRelatorio(${id})" data-id="${id}">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Ver Relatório
              </button>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  // =============================================
  // VER RELATÓRIO — abre modal com dados da mentoria
  // =============================================
  window.verRelatorio = async function (idMentoria) {
    try {
      const res = await fetch(`/mentorias/${idMentoria}`);
      if (!res.ok) throw new Error(`Erro ${res.status}`);

      const m = await res.json();

      document.getElementById('verData').textContent            = m.data ? new Date(m.data).toLocaleDateString('pt-BR') : '—';
      document.getElementById('verTema').textContent            = m.tema || '—';
      document.getElementById('verRelatorio').textContent       = m.relatorio || 'Sem relatório registrado.';
      document.getElementById('verEncaminhamentos').textContent = m.encaminhamentos || 'Nenhum encaminhamento.';

      abrirModal(modalVer);

    } catch (err) {
      console.error('Erro ao buscar relatório:', err);
      alert('Não foi possível carregar o relatório.');
    }
  };

  // =============================================
  // SALVAR NOVO RELATÓRIO
  // =============================================
  formNovo.addEventListener('submit', async function (e) {
    e.preventDefault();

    const btnSalvar = document.getElementById('btnSalvarRelatorio');
    btnSalvar.disabled = true;
    btnSalvar.textContent = 'Salvando...';

    const idMentor = localStorage.getItem('idUsuario') || null;

    if (!idMentor) {
      alert('Sessao expirada. Faca login novamente.');
      btnSalvar.disabled = false;
      btnSalvar.textContent = 'Salvar';
      return;
    }

    const payload = {
      id_aluno:         Number(idAluno),
      id_mentor:        Number(idMentor),
      data:             document.getElementById('campoDataMentoria').value,
      tema:             document.getElementById('campoTemaModal').value,
      relatorio:        document.getElementById('campoRelatorio').value,
      encaminhamentos:  document.getElementById('campoEncaminhamentos').value,
      formato:          'individual',
      duracao:          60,
    };

    try {
      const res = await fetch('/mentorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`Erro ${res.status}`);

      fecharModal(modalNovo);
      formNovo.reset();
      if (campoAlunoModal) campoAlunoModal.value = nomeAlunoAtual;
      const campoTema = document.getElementById('campoTemaModal');
      if (campoTema) campoTema.value = '';
      await carregarHistorico();

    } catch (err) {
      console.error('Erro ao salvar relatório:', err);
      alert('Não foi possível salvar o relatório. Tente novamente.');
    } finally {
      btnSalvar.disabled = false;
      btnSalvar.textContent = 'Salvar';
    }
  });

  // =============================================
  // CONTROLE DOS MODAIS
  // =============================================
  function abrirModal(modal)  { modal.classList.add('aberto');    }
  function fecharModal(modal) { modal.classList.remove('aberto'); }

  btnNovoRelatorio.addEventListener('click',  () => abrirModal(modalNovo));
  btnFecharModal.addEventListener('click',    () => fecharModal(modalNovo));
  btnCancelarModal.addEventListener('click',  () => fecharModal(modalNovo));
  btnFecharVerModal.addEventListener('click', () => fecharModal(modalVer));
  btnFecharVerRel.addEventListener('click',   () => fecharModal(modalVer));

  // Fecha ao clicar fora
  [modalNovo, modalVer].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) fecharModal(modal);
    });
  });

  // Fecha com Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      fecharModal(modalNovo);
      fecharModal(modalVer);
    }
  });

  // =============================================
  // INICIALIZAÇÃO
  // =============================================
  carregarDadosAluno();
  carregarHistorico();

});

// Logout
function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}
