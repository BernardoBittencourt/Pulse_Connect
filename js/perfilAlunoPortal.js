document.addEventListener('DOMContentLoaded', function () {

  // Redireciona para o login se não autenticado ou perfil divergente
  if (!Auth.requireAuth('aluno')) return;

  const form      = document.getElementById('perfilPortalForm');
  const btnSalvar  = document.getElementById('btnSalvar');
  const btnCancelar = document.getElementById('btnCancelar');

  let dadosOriginais = {};

  getAluno()
    .then(function (aluno) {
      dadosOriginais = Object.assign({}, aluno);
      preencherFormulario(aluno);
      preencherIdentidade(aluno);
    })
    .catch(function (err) {
      console.error('[perfilAlunoPortal] Erro ao carregar dados:', err);
      mostrarFeedback('erro', 'Não foi possível carregar seus dados. Tente recarregar a página.');
    });

  function preencherFormulario(aluno) {
    setValue('portalInputNome',    aluno.nome);
    setValue('portalInputEmail',   aluno.email);
    setValue('portalInputTelefone', aluno.telefone);
    setValue('portalInputEndereco', aluno.endereco);
    setSelectValue('portalInputStatus', aluno.statusProfissional);

    const programaLabel = aluno.turma
      ? aluno.programa + ' — ' + aluno.turma
      : aluno.programa;
    setValue('portalRoPrograma', programaLabel);
    setValue('portalRoIngresso', formatarData(aluno.dataIngresso));
  }

  function preencherIdentidade(aluno) {
    setText('portalNome',      aluno.nome);
    setText('portalEmailInfo', aluno.email);
    setText('portalTelInfo',   aluno.telefone || '—');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validarFormulario()) return;

    const dadosAtualizados = {
      nome:               document.getElementById('portalInputNome').value.trim(),
      email:              document.getElementById('portalInputEmail').value.trim(),
      telefone:           document.getElementById('portalInputTelefone').value.trim(),
      endereco:           document.getElementById('portalInputEndereco').value.trim(),
      statusProfissional: document.getElementById('portalInputStatus').value,
    };

    btnSalvar.textContent = 'Salvando...';
    btnSalvar.disabled = true;

    updateAluno(dadosAtualizados)
      .then(function (resp) {
        if (resp.ok) {
          // Mescla campos atualizados preservando campos não retornados pelo PUT (ex: telefone)
          Object.assign(dadosOriginais, resp.data);
          preencherIdentidade(dadosOriginais);
          Auth.updateUsuario({ nome: resp.data.nome, email: resp.data.email });
          mostrarFeedback('sucesso');
        } else {
          mostrarFeedback('erro', resp.error || 'Erro ao salvar. Tente novamente.');
        }
      })
      .catch(function () {
        mostrarFeedback('erro', 'Erro de conexão. Tente novamente.');
      })
      .finally(function () {
        btnSalvar.innerHTML =
          '<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">' +
            '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>' +
          '</svg> Salvar Alterações';
        btnSalvar.disabled = false;
      });
  });

  btnCancelar.addEventListener('click', function () {
    preencherFormulario(dadosOriginais);
    ocultarFeedbacks();
  });

  function validarFormulario() {
    let valido = true;
    const erroNome  = document.getElementById('erroNome');
    const erroEmail = document.getElementById('erroEmail');
    if (erroNome)  erroNome.textContent  = '';
    if (erroEmail) erroEmail.textContent = '';

    const nome  = document.getElementById('portalInputNome').value.trim();
    const email = document.getElementById('portalInputEmail').value.trim();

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

  function mostrarFeedback(tipo, msg) {
    ocultarFeedbacks();
    if (tipo === 'sucesso') {
      const el = document.getElementById('feedbackSucesso');
      if (el) {
        el.style.display = 'flex';
        setTimeout(function () { el.style.display = 'none'; }, 4000);
      }
    } else {
      const el    = document.getElementById('feedbackErro');
      const elMsg = document.getElementById('feedbackErroMsg');
      if (el) {
        if (elMsg) elMsg.textContent = msg;
        el.style.display = 'flex';
      }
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

  function setSelectValue(id, val) {
    const el = document.getElementById(id);
    if (!el) return;
    Array.from(el.options).forEach(function (opt) {
      opt.selected = opt.value === val;
    });
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val || '—';
  }

  function formatarData(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  }

});

function previewFoto(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const foto = document.getElementById('portalFoto');
      if (foto) foto.src = e.target.result;
    };
    reader.readAsDataURL(input.files[0]);
  }
}

function logout() {
  Auth.logout();
}
