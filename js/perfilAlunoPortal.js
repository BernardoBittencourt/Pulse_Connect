document.addEventListener('DOMContentLoaded', function () {

  const form = document.getElementById('perfilPortalForm');
  const btnSalvar = document.getElementById('btnSalvar');
  const btnCancelar = document.getElementById('btnCancelar');

  let dadosOriginais = {};

  getMockAluno().then(function (aluno) {
    dadosOriginais = { ...aluno };
    preencherFormulario(aluno);
    preencherIndicadores(aluno);
    preencherHistorico(aluno.historicoPrograma);
  });

  /* ---- Preenche todos os campos do formulário ---- */
  function preencherFormulario(aluno) {
    setValue('portalInputNome', aluno.nome);
    setValue('portalInputEmail', aluno.email);
    setValue('portalInputTelefone', aluno.telefone);
    setValue('portalInputEndereco', aluno.endereco);
    setValue('portalInputCidade', aluno.cidade);
    setSelectValue('portalInputEstado', aluno.estado);
    setSelectValue('portalInputEscolaridade', aluno.escolaridade);
    setSelectValue('portalInputStatus', aluno.statusProfissional);

    // Campos somente leitura
    setValue('portalRoPrograma', aluno.programa);
    setValue('portalRoTurma', aluno.turma);
    setValue('portalRoIngresso', formatarData(aluno.dataIngresso));
    setValue('portalRoEtapa', aluno.etapaPrograma);

    // Identidade sidebar
    const elNome = document.getElementById('portalNome');
    if (elNome) elNome.textContent = aluno.nome;
    const elBadge = document.getElementById('portalBadge');
    if (elBadge) elBadge.textContent = aluno.programa + ' ' + aluno.turma.replace('Turma ', '');
  }

  /* ---- Preenche indicadores da coluna lateral ---- */
  function preencherIndicadores(aluno) {
    setText('portalFreq', aluno.frequencia + '%');
    setText('portalAulas', aluno.aulasPresentes + '/' + aluno.totalAulas);
    setText('portalEventos', aluno.eventos);
    setText('portalMentorias', aluno.mentorias);
  }

  /* ---- Preenche histórico ---- */
  function preencherHistorico(historico) {
    const lista = document.getElementById('historicoLista');
    if (!lista) return;

    if (!historico || historico.length === 0) {
      lista.innerHTML = '<p class="historico-vazio">Nenhum registro de histórico disponível.</p>';
      return;
    }

    const STATUS_BADGE = {
      'Em andamento': 'badge--pendente',
      'Concluído':    'badge--ativo',
      'Participou':   'badge--ativo'
    };

    lista.innerHTML = historico.map(function (item) {
      const badgeClass = STATUS_BADGE[item.status] || 'badge--pendente';
      return `
        <div class="historico-item">
          <div>
            <p class="historico-item__nome">${item.nome}</p>
            <p class="historico-item__periodo">${item.periodo}</p>
          </div>
          <span class="badge ${badgeClass}">${item.status}</span>
        </div>
      `;
    }).join('');
  }

  /* ---- Submissão do formulário (PUT /alunos/:id/portal) ---- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validarFormulario()) return;

    const dadosAtualizados = {
      nome:              document.getElementById('portalInputNome').value.trim(),
      email:             document.getElementById('portalInputEmail').value.trim(),
      telefone:          document.getElementById('portalInputTelefone').value.trim(),
      endereco:          document.getElementById('portalInputEndereco').value.trim(),
      cidade:            document.getElementById('portalInputCidade').value.trim(),
      estado:            document.getElementById('portalInputEstado').value,
      escolaridade:      document.getElementById('portalInputEscolaridade').value,
      statusProfissional: document.getElementById('portalInputStatus').value
    };

    btnSalvar.textContent = 'Salvando...';
    btnSalvar.disabled = true;

    putMockAluno(dadosAtualizados)
      .then(function (resp) {
        if (resp.ok) {
          dadosOriginais = { ...resp.data };
          // Atualiza nome na sidebar
          const elNome = document.getElementById('portalNome');
          if (elNome) elNome.textContent = dadosAtualizados.nome;
          localStorage.setItem('nomeUsuario', dadosAtualizados.nome.split(' ')[0]);
          mostrarFeedback('sucesso');
        } else {
          mostrarFeedback('erro', 'Erro ao salvar. Tente novamente.');
        }
      })
      .catch(function () {
        mostrarFeedback('erro', 'Erro de conexão. Tente novamente.');
      })
      .finally(function () {
        btnSalvar.innerHTML = `
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Salvar Alterações`;
        btnSalvar.disabled = false;
      });
  });

  /* ---- Cancelar: reverte campos para os valores originais ---- */
  btnCancelar.addEventListener('click', function () {
    preencherFormulario(dadosOriginais);
    ocultarFeedbacks();
  });

  /* ---- Validação ---- */
  function validarFormulario() {
    let valido = true;

    const nome = document.getElementById('portalInputNome').value.trim();
    const email = document.getElementById('portalInputEmail').value.trim();
    const erroNome = document.getElementById('erroNome');
    const erroEmail = document.getElementById('erroEmail');

    if (erroNome) erroNome.textContent = '';
    if (erroEmail) erroEmail.textContent = '';

    if (!nome) {
      if (erroNome) erroNome.textContent = 'O nome é obrigatório.';
      valido = false;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (erroEmail) erroEmail.textContent = 'Informe um e-mail válido.';
      valido = false;
    }

    return valido;
  }

  /* ---- Feedback visual ---- */
  function mostrarFeedback(tipo, msg) {
    ocultarFeedbacks();
    if (tipo === 'sucesso') {
      const el = document.getElementById('feedbackSucesso');
      if (el) {
        el.style.display = 'flex';
        setTimeout(function () { el.style.display = 'none'; }, 4000);
      }
    } else {
      const el = document.getElementById('feedbackErro');
      const elMsg = document.getElementById('feedbackErroMsg');
      if (el) {
        if (elMsg) elMsg.textContent = msg || 'Erro ao salvar dados.';
        el.style.display = 'flex';
      }
    }
  }

  function ocultarFeedbacks() {
    const s = document.getElementById('feedbackSucesso');
    const e = document.getElementById('feedbackErro');
    if (s) s.style.display = 'none';
    if (e) e.style.display = 'none';
  }

  /* ---- Helpers ---- */
  function setValue(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val || '';
  }

  function setSelectValue(id, val) {
    const el = document.getElementById(id);
    if (!el) return;
    Array.from(el.options).forEach(function (opt) {
      opt.selected = opt.value === val;
    });
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function formatarData(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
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
