document.addEventListener('DOMContentLoaded', function () {

  // =============================================
  // ESTADO DO CALENDÁRIO
  // =============================================
  const hoje = new Date();
  let mesAtual  = hoje.getMonth();      // 0-11
  let anoAtual  = hoje.getFullYear();

  const MESES_PT = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  let mentoriasDoMes = [];  // Cache das mentorias do mês atual
  let mentorandosLista = []; // Cache para busca no modal
  let idAlunoSelecionado = null;
  let tipoBuscaAtivo = 'nome';

  const idMentor = localStorage.getItem('idUsuario') || null;

  // Dados fictícios para demonstração (usados quando o banco está vazio)
  const MOCK_MENTORANDOS = [
    { id_usuario: 42, nome: 'Luana Santos',    email: 'luana.santos@email.com' },
    { id_usuario: 17, nome: 'Pedro Alves',     email: 'pedro.alves@email.com' },
    { id_usuario: 8,  nome: 'Maria Fernandes', email: 'maria.fernandes@email.com' },
  ];

  const MOCK_MENTORIAS = [
    { id_mentoria: 901, data: '2026-06-10T10:00:00', tema: 'Orientação de carreira',  nome_aluno: 'Luana Santos' },
    { id_mentoria: 902, data: '2026-06-18T14:00:00', tema: 'Revisão de projeto',      nome_aluno: 'Pedro Alves' },
    { id_mentoria: 903, data: '2026-06-25T09:00:00', tema: 'Preparação para estágio', nome_aluno: 'Maria Fernandes' },
  ];

  // =============================================
  // ELEMENTOS
  // =============================================
  const tituloMesEl   = document.getElementById('tituloMes');
  const calendarioGrid = document.getElementById('calendarioGrid');
  const btnAnterior   = document.getElementById('btnMesAnterior');
  const btnProximo    = document.getElementById('btnProximoMes');
  const btnAgendar    = document.getElementById('btnAgendar');

  // Modal agendar
  const modalAgendar       = document.getElementById('modalAgendar');
  const btnFecharAgendar   = document.getElementById('btnFecharAgendar');
  const btnCancelarAgendar = document.getElementById('btnCancelarAgendar');
  const formAgendar        = document.getElementById('formAgendar');
  const campoBuscaAluno    = document.getElementById('campoBuscaAluno');
  const resultadosBusca    = document.getElementById('resultadosBusca');
  const alunoSelecionadoInfo = document.getElementById('alunoSelecionadoInfo');

  // =============================================
  // RENDERIZAR CALENDÁRIO
  // =============================================
  function renderizarCalendario() {
    tituloMesEl.textContent = `${MESES_PT[mesAtual]} ${anoAtual}`;

    // Remove todas as células existentes, mantendo os 7 cabeçalhos
    const cabecalhos = calendarioGrid.querySelectorAll('.calendario-dia-semana');
    calendarioGrid.innerHTML = '';
    cabecalhos.forEach(c => calendarioGrid.appendChild(c));

    const primeiroDia = new Date(anoAtual, mesAtual, 1).getDay();  // 0=Dom
    const totalDias   = new Date(anoAtual, mesAtual + 1, 0).getDate();
    const diasMesAnt  = new Date(anoAtual, mesAtual, 0).getDate();

    let celulas = [];

    // Dias do mês anterior (preenchimento)
    for (let i = primeiroDia - 1; i >= 0; i--) {
      celulas.push({ dia: diasMesAnt - i, outroMes: true });
    }

    // Dias do mês atual
    for (let d = 1; d <= totalDias; d++) {
      celulas.push({ dia: d, outroMes: false });
    }

    // Dias do próximo mês para completar a grade
    const resto = celulas.length % 7;
    if (resto !== 0) {
      for (let d = 1; d <= (7 - resto); d++) {
        celulas.push({ dia: d, outroMes: true, proximo: true });
      }
    }

    const totalLinhas = celulas.length / 7;

    celulas.forEach((celula, idx) => {
      const div = document.createElement('div');
      div.className = 'calendario-celula';

      const linhaAtual = Math.floor(idx / 7);
      if (linhaAtual === totalLinhas - 1) {
        div.classList.add('calendario-celula--ultima-linha');
      }

      if (celula.outroMes) {
        div.classList.add('calendario-celula--outro-mes');
      }

      // Verifica se há mentoria neste dia
      const evento = !celula.outroMes
        ? mentoriasDoMes.find(m => {
            const dataM = new Date(m.data);
            return dataM.getDate() === celula.dia
              && dataM.getMonth() === mesAtual
              && dataM.getFullYear() === anoAtual;
          })
        : null;

      if (evento) {
        div.classList.add('calendario-celula--evento');
        const nomeAluno = evento.nome_aluno || evento.aluno || '';
        div.innerHTML = `
          <span class="calendario-celula__dia">${celula.dia}</span>
          <span class="evento-label">Mentoria</span>
          ${nomeAluno ? `<span class="evento-aluno">${nomeAluno}</span>` : ''}
        `;
      } else {
        div.innerHTML = `<span class="calendario-celula__dia">${celula.outroMes ? '' : celula.dia}</span>`;
      }

      calendarioGrid.appendChild(div);
    });
  }

  // =============================================
  // BUSCAR MENTORIAS DO MÊS
  // =============================================
  async function buscarMentoriasMes() {
    try {
      const mesParam = String(mesAtual + 1).padStart(2, '0');
      if (!idMentor) {
        console.warn('idMentor nao encontrado no localStorage');
        mentoriasDoMes = [];
        renderizarCalendario();
        return;
      }
      const endpoint = `/mentores/${idMentor}/mentorias?mes=${anoAtual}-${mesParam}`;

      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`Erro ${res.status}`);

      const dados = await res.json();
      mentoriasDoMes = dados.length > 0 ? dados : MOCK_MENTORIAS;

    } catch (err) {
      console.error('Erro ao buscar mentorias do mês:', err);
      mentoriasDoMes = MOCK_MENTORIAS;
    }

    renderizarCalendario();
  }

  // =============================================
  // CARREGAR MENTORANDOS (para busca no modal)
  // =============================================
  async function carregarMentorandos() {
    try {
      if (!idMentor) {
        mentorandosLista = [];
        return;
      }
      const endpoint = `/mentores/${idMentor}/mentorandos`;
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`Erro ${res.status}`);
      const dados = await res.json();
      mentorandosLista = dados.length > 0 ? dados : MOCK_MENTORANDOS;
    } catch (err) {
      console.error('Erro ao carregar mentorandos para busca:', err);
      mentorandosLista = MOCK_MENTORANDOS;
    }
  }

  // =============================================
  // BUSCA DE ALUNOS NO MODAL
  // =============================================
  function filtrarMentorandos(termo) {
    if (!termo.trim()) {
      resultadosBusca.classList.remove('visivel');
      resultadosBusca.innerHTML = '';
      return;
    }

    const termoLower = termo.toLowerCase();
    const filtrados = mentorandosLista.filter(a => {
      if (tipoBuscaAtivo === 'nome') {
        return (a.nome || '').toLowerCase().includes(termoLower);
      }
      if (tipoBuscaAtivo === 'email') {
        return (a.email || '').toLowerCase().includes(termoLower);
      }
      return false;
    });

    if (filtrados.length === 0) {
      resultadosBusca.innerHTML = `
        <div class="resultado-item" style="color:var(--color-text-support); cursor:default;">
          Nenhum aluno encontrado.
        </div>`;
    } else {
      resultadosBusca.innerHTML = filtrados.map(a => `
        <div class="resultado-item" data-id="${a.id_usuario}" data-nome="${a.nome || ''}">
          <span class="resultado-item__nome">${a.nome || '—'}</span>
          <span class="resultado-item__detalhe">${a.email || ''}</span>
        </div>
      `).join('');

      resultadosBusca.querySelectorAll('.resultado-item[data-id]').forEach(item => {
        item.addEventListener('click', () => selecionarAluno(item.dataset.id, item.dataset.nome));
      });
    }

    resultadosBusca.classList.add('visivel');
  }

  function selecionarAluno(id, nome) {
    idAlunoSelecionado = id;
    campoBuscaAluno.value = nome;
    resultadosBusca.classList.remove('visivel');
    alunoSelecionadoInfo.textContent = `Aluno selecionado: ${nome}`;
    alunoSelecionadoInfo.classList.add('visivel');
  }

  // =============================================
  // SUBMIT DO FORMULÁRIO DE AGENDAMENTO
  // =============================================
  formAgendar.addEventListener('submit', async function (e) {
    e.preventDefault();

    if (!idAlunoSelecionado) {
      alert('Selecione um aluno antes de agendar.');
      return;
    }

    const btnConfirmar = document.getElementById('btnConfirmarAgendar');
    btnConfirmar.disabled = true;
    btnConfirmar.textContent = 'Agendando...';

    const data    = document.getElementById('campoData').value;
    const horario = document.getElementById('campoHorario').value;
    const tema    = document.getElementById('campoTema').value;
    const obs     = document.getElementById('campoObservacoes').value;

    if (!idMentor) {
      alert('Sessao expirada. Faca login novamente.');
      btnConfirmar.disabled = false;
      btnConfirmar.textContent = 'Agendar';
      return;
    }

    const payload = {
      id_aluno:    Number(idAlunoSelecionado),
      id_mentor:   Number(idMentor),
      data:        `${data}T${horario}:00`,
      tema:        tema,
      duracao:     60,
      formato:     'individual',
      observacoes: obs || undefined,
    };

    try {
      const res = await fetch('/mentorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`Erro ${res.status}`);

      fecharModal(modalAgendar);
      formAgendar.reset();
      idAlunoSelecionado = null;
      alunoSelecionadoInfo.classList.remove('visivel');
      await buscarMentoriasMes();

    } catch (err) {
      console.error('Erro ao agendar mentoria:', err);
      alert('Não foi possível agendar a mentoria. Tente novamente.');
    } finally {
      btnConfirmar.disabled = false;
      btnConfirmar.textContent = 'Agendar';
    }
  });

  // =============================================
  // CONTROLE DOS MODAIS
  // =============================================
  function abrirModal(modal)  { modal.classList.add('aberto');    }
  function fecharModal(modal) { modal.classList.remove('aberto'); }

  btnAgendar.addEventListener('click', () => abrirModal(modalAgendar));
  btnFecharAgendar.addEventListener('click',   () => fecharModal(modalAgendar));
  btnCancelarAgendar.addEventListener('click', () => fecharModal(modalAgendar));

  modalAgendar.addEventListener('click', (e) => {
    if (e.target === modalAgendar) fecharModal(modalAgendar);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharModal(modalAgendar);
  });

  // =============================================
  // NAVEGAÇÃO DE MESES
  // =============================================
  btnAnterior.addEventListener('click', () => {
    mesAtual--;
    if (mesAtual < 0) { mesAtual = 11; anoAtual--; }
    buscarMentoriasMes();
  });

  btnProximo.addEventListener('click', () => {
    mesAtual++;
    if (mesAtual > 11) { mesAtual = 0; anoAtual++; }
    buscarMentoriasMes();
  });

  // =============================================
  // PILLS DE FILTRO DE BUSCA
  // =============================================
  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', function () {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('ativo'));
      this.classList.add('ativo');
      tipoBuscaAtivo = this.dataset.tipo;
      campoBuscaAluno.placeholder = tipoBuscaAtivo === 'email'
        ? 'Escreva o e-mail do aluno'
        : 'Escreva o nome do aluno';
      filtrarMentorandos(campoBuscaAluno.value);
    });
  });

  // =============================================
  // EVENTO DE BUSCA NO MODAL
  // =============================================
  campoBuscaAluno.addEventListener('input', function () {
    idAlunoSelecionado = null;
    alunoSelecionadoInfo.classList.remove('visivel');
    filtrarMentorandos(this.value);
  });

  // =============================================
  // INICIALIZAÇÃO
  // =============================================
  carregarMentorandos();
  buscarMentoriasMes();

});

// Logout
function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}
