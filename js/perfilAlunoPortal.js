// Visualização e edição do perfil no Portal do Aluno.
// Leitura:  GET /alunos/:id/portal
// Escrita:  PUT /alunos/:id/portal
// Campos editáveis: nome, email, telefone, status_profissional
// Somente-leitura:  programa_ingresso, data_ingresso (RN09)
// Depende de: auth.js, portalAluno.js (carregados antes)

document.addEventListener('DOMContentLoaded', function () {

  const form      = document.getElementById('perfilPortalForm');
  const btnSalvar = document.getElementById('btnSalvar');
  const btnCancel = document.getElementById('btnCancelar');

  const usuario = Auth.getUsuario();
  const idAluno = usuario ? usuario.id_usuario : localStorage.getItem('idAluno');

  if (!idAluno) {
    window.location.href = '../index.html';
    return;
  }

  let dadosOriginais = {};

  // Aplica máscara progressiva ao campo de telefone enquanto o usuário digita
  const inputTel = document.getElementById('portalInputTelefone');
  if (inputTel) {
    inputTel.addEventListener('input', function () {
      this.value = mascaraTelefone(this.value);
    });
  }

  // Busca os dados do portal do aluno via GET /alunos/:id/portal e preenche o formulário
  Auth.fetch('/alunos/' + idAluno + '/portal')
    .then(function (dados) {
      if (!dados) return;
      const u = dados.usuario || {};
      const aluno = {
        nome:                u.nome                     || '',
        email:               u.email                    || '',
        telefone:            dados.telefone             || '',
        status_profissional: dados.status_profissional  || '',
        programa_ingresso:   dados.programa_ingresso    || '',
        data_ingresso:       dados.data_ingresso        || '',
      };
      dadosOriginais = Object.assign({}, aluno);
      preencherFormulario(aluno);
      preencherIdentidade(aluno);
    })
    .catch(function (err) {
      console.error('Erro ao carregar perfil:', err);
      mostrarFeedback('erro', 'Não foi possível carregar seus dados. Tente novamente.');
    });

  // Valida o formulário e envia as alterações via PUT /alunos/:id/portal
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validarFormulario()) return;

    const statusVal = document.getElementById('portalInputStatus').value;
    const payload = {
      nome:                document.getElementById('portalInputNome').value.trim(),
      email:               document.getElementById('portalInputEmail').value.trim(),
      telefone:            document.getElementById('portalInputTelefone').value.trim(),
      status_profissional: statusVal || undefined,
    };

    btnSalvar.textContent = 'Salvando...';
    btnSalvar.disabled = true;

    Auth.fetch('/alunos/' + idAluno + '/portal', {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
      .then(function (resp) {
        if (!resp) return;
        const u = resp.usuario || resp;
        const atualizado = {
          nome:                resp.nome  || u.nome  || payload.nome,
          email:               resp.email || u.email || payload.email,
          telefone:            payload.telefone,
          status_profissional: payload.status_profissional || dadosOriginais.status_profissional,
          programa_ingresso:   dadosOriginais.programa_ingresso,
          data_ingresso:       dadosOriginais.data_ingresso,
        };
        dadosOriginais = Object.assign({}, atualizado);
        preencherIdentidade(atualizado);

        // Mantém o nome sincronizado na sessão JWT local
        const sessao = Auth.getUsuario();
        if (sessao) {
          sessao.nome = payload.nome;
          Auth.setSession(Auth.getToken(), sessao);
        }

        mostrarFeedback('sucesso');
      })
      .catch(function (err) {
        mostrarFeedback('erro', err.message || 'Erro ao salvar. Tente novamente.');
      })
      .finally(function () {
        btnSalvar.innerHTML =
          '<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">' +
            '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>' +
          '</svg> Salvar Alterações';
        btnSalvar.disabled = false;
      });
  });

  // Restaura os valores originais no formulário e oculta os feedbacks
  btnCancel.addEventListener('click', function () {
    preencherFormulario(dadosOriginais);
    ocultarFeedbacks();
  });

  // Valida nome e e-mail; exibe mensagens de erro inline e retorna false se inválido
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

  // Preenche os inputs editáveis do formulário com os dados do objeto aluno
  function preencherFormulario(aluno) {
    setValue('portalInputNome',     aluno.nome);
    setValue('portalInputEmail',    aluno.email);
    setValue('portalInputTelefone', aluno.telefone);
    setSelectValue('portalInputStatus', aluno.status_profissional);
    setValue('portalRoPrograma', aluno.programa_ingresso);
    setValue('portalRoIngresso', formatarData(aluno.data_ingresso));
  }

  // Atualiza os campos de exibição (nome, email, telefone) no cabeçalho do perfil
  function preencherIdentidade(aluno) {
    setText('portalNome',      aluno.nome);
    setText('portalEmailInfo', aluno.email);
    setText('portalTelInfo',   aluno.telefone || '—');
  }

  // Exibe o banner de sucesso (auto-oculta após 4s) ou o de erro com a mensagem recebida
  function mostrarFeedback(tipo, msg) {
    ocultarFeedbacks();
    if (tipo === 'sucesso') {
      const el = document.getElementById('feedbackSucesso');
      if (el) {
        el.style.display = 'flex';
        setTimeout(function () { el.style.display = 'none'; }, 4000);
      }
    } else {
      const elErro = document.getElementById('feedbackErro');
      const elMsg  = document.getElementById('feedbackErroMsg');
      if (elErro) {
        if (elMsg) elMsg.textContent = msg || 'Erro ao salvar.';
        elErro.style.display = 'flex';
      }
    }
  }

  // Oculta todos os banners de feedback
  function ocultarFeedbacks() {
    ['feedbackSucesso', 'feedbackErro'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }

  // Define o value de um input pelo ID
  function setValue(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val || '';
  }

  // Seleciona a opção correta num <select> pelo valor
  function setSelectValue(id, val) {
    const el = document.getElementById(id);
    if (!el) return;
    Array.from(el.options).forEach(opt => { opt.selected = opt.value === val; });
  }

  // Define o textContent de um elemento pelo ID
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val || '—';
  }

});

// Formata data ISO para o padrão brasileiro DD/MM/YYYY (usada inline no HTML)
function formatarData(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('pt-BR');
}

// Aplica máscara progressiva: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
function mascaraTelefone(valor) {
  const d = valor.replace(/\D/g, '').substring(0, 11);
  if (d.length === 0)  return '';
  if (d.length <= 2)   return '(' + d;
  if (d.length <= 6)   return '(' + d.slice(0, 2) + ') ' + d.slice(2);
  if (d.length <= 10)  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
}

// Pré-visualiza a foto selecionada no elemento #portalFoto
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
