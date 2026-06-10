document.addEventListener('DOMContentLoaded', function () {

  const form = document.getElementById('perfilExAlunoForm');
  const btnSalvar = document.getElementById('btnSalvar');
  const btnCancelar = document.getElementById('btnCancelar');
  let dadosOriginais = {};

  getMockExAluno().then(function (exAluno) {
    dadosOriginais = { ...exAluno };
    preencherFormulario(exAluno);
    preencherIndicadores(exAluno);
  });

  function preencherFormulario(exAluno) {
    setValue('exNome', exAluno.nome);
    setValue('exEmail', exAluno.email);
    setValue('exTelefone', exAluno.telefone);
    setValue('exEndereco', exAluno.endereco);
    setValue('exCidade', exAluno.cidade);
    setSelect('exEstado', exAluno.estado);
    setValue('exEmpresa', exAluno.empresaAtual || '');
    setValue('exCargo', exAluno.cargoAtual || '');
    setSelect('exEscolaridade', exAluno.escolaridade);
    setSelect('exStatus', exAluno.statusProfissional);

    setValue('roPrograma', exAluno.programa);
    setValue('roTurma', exAluno.turma);
    setValue('roConclusao', formatarData(exAluno.dataConclusao));
    setValue('roStatus', exAluno.statusAluno);

    const elNome = document.getElementById('portalNome');
    if (elNome) elNome.textContent = exAluno.nome;
    const elBadge = document.getElementById('portalBadge');
    if (elBadge) elBadge.textContent = exAluno.programa + ' ' + exAluno.turma.replace('Turma ', '');
  }

  function preencherIndicadores(exAluno) {
    setText('portalFreq', exAluno.frequencia + '%');
    setText('portalEventos', exAluno.eventos);
    setText('portalMentorias', exAluno.mentorias);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validar()) return;

    const dados = {
      nome: document.getElementById('exNome').value.trim(),
      email: document.getElementById('exEmail').value.trim(),
      telefone: document.getElementById('exTelefone').value.trim(),
      endereco: document.getElementById('exEndereco').value.trim(),
      cidade: document.getElementById('exCidade').value.trim(),
      estado: document.getElementById('exEstado').value,
      empresaAtual: document.getElementById('exEmpresa').value.trim(),
      cargoAtual: document.getElementById('exCargo').value.trim(),
      escolaridade: document.getElementById('exEscolaridade').value,
      statusProfissional: document.getElementById('exStatus').value
    };

    btnSalvar.textContent = 'Salvando...';
    btnSalvar.disabled = true;

    putMockExAluno(dados).then(function (resp) {
      if (resp.ok) {
        dadosOriginais = { ...resp.data };
        const elNome = document.getElementById('portalNome');
        if (elNome) elNome.textContent = dados.nome;
        localStorage.setItem('nomeUsuario', dados.nome.split(' ')[0]);
        mostrarFeedback('sucesso');
      } else {
        mostrarFeedback('erro');
      }
    }).finally(function () {
      btnSalvar.innerHTML = '<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg> Salvar Alterações';
      btnSalvar.disabled = false;
    });
  });

  btnCancelar.addEventListener('click', function () {
    preencherFormulario(dadosOriginais);
    ocultarFeedbacks();
  });

  function validar() {
    let ok = true;
    const erroNome = document.getElementById('erroNome');
    const erroEmail = document.getElementById('erroEmail');
    if (erroNome) erroNome.textContent = '';
    if (erroEmail) erroEmail.textContent = '';

    const nome = document.getElementById('exNome').value.trim();
    const email = document.getElementById('exEmail').value.trim();
    if (!nome) { if (erroNome) erroNome.textContent = 'Nome obrigatório.'; ok = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (erroEmail) erroEmail.textContent = 'E-mail inválido.'; ok = false; }
    return ok;
  }

  function mostrarFeedback(tipo) {
    ocultarFeedbacks();
    const el = document.getElementById(tipo === 'sucesso' ? 'feedbackSucesso' : 'feedbackErro');
    if (el) {
      el.style.display = 'flex';
      if (tipo === 'sucesso') setTimeout(function () { el.style.display = 'none'; }, 4000);
    }
  }

  function ocultarFeedbacks() {
    ['feedbackSucesso', 'feedbackErro'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }

  function setValue(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val || '';
  }

  function setSelect(id, val) {
    const el = document.getElementById(id);
    if (!el) return;
    Array.from(el.options).forEach(function (opt) { opt.selected = opt.value === val; });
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
