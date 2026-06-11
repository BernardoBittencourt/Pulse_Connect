document.addEventListener('DOMContentLoaded', function () {

  const form = document.getElementById('perfilPortalForm');
  const btnSalvar = document.getElementById('btnSalvar');
  const btnCancelar = document.getElementById('btnCancelar');

  let dadosOriginais = {}; // Cópia dos dados para restaurar ao cancelar

  // Formata o telefone progressivamente conforme o usuário digita
  document.getElementById('portalInputTelefone').addEventListener('input', function () {
    var pos = this.selectionStart;
    var oldLen = this.value.length;
    this.value = formatarTelefone(this.value);
    this.selectionStart = this.selectionEnd = pos + (this.value.length - oldLen);
  });

  getMockAluno().then(function (aluno) {
    dadosOriginais = { ...aluno };
    preencherFormulario(aluno);
    preencherIdentidade(aluno);
  });

  function preencherFormulario(aluno) {
    setValue('portalInputNome', aluno.nome);
    setValue('portalInputEmail', aluno.email);
    setValue('portalInputTelefone', formatarTelefone(aluno.telefone || ''));
    setValue('portalInputEndereco', aluno.endereco);
    setSelectValue('portalInputStatus', aluno.statusProfissional);

    setValue('portalRoPrograma', aluno.programa + ' — ' + aluno.turma);
    setValue('portalRoIngresso', formatarDataLonga(aluno.dataIngresso));
  }

  function preencherIdentidade(aluno) {
    setText('portalNome', aluno.nome);
    setText('portalEmailInfo', aluno.email);
    setText('portalTelInfo', aluno.telefone || '—');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validarFormulario()) return;

    const dadosAtualizados = {
      nome:              document.getElementById('portalInputNome').value.trim(),
      email:             document.getElementById('portalInputEmail').value.trim(),
      telefone:          document.getElementById('portalInputTelefone').value.trim(),
      endereco:          document.getElementById('portalInputEndereco').value.trim(),
      statusProfissional: document.getElementById('portalInputStatus').value
    };

    btnSalvar.textContent = 'Salvando...';
    btnSalvar.disabled = true;

    putMockAluno(dadosAtualizados)
      .then(function (resp) {
        if (resp.ok) {
          dadosOriginais = { ...resp.data };
          preencherIdentidade(resp.data);
          localStorage.setItem('nomeUsuario', dadosAtualizados.nome.split(' ')[0]); // Sincroniza o nome exibido na sidebar
          mostrarFeedback('sucesso');
        } else {
          mostrarFeedback('erro', 'Erro ao salvar. Tente novamente.');
        }
      })
      .catch(function () {
        mostrarFeedback('erro', 'Erro de conexão. Tente novamente.');
      })
      .finally(function () {
        btnSalvar.innerHTML = '<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg> Salvar Alterações';
        btnSalvar.disabled = false;
      });
  });

  btnCancelar.addEventListener('click', function () {
    preencherFormulario(dadosOriginais);
    ocultarFeedbacks();
  });

  function validarFormulario() {
    let valido = true;
    const erroNome = document.getElementById('erroNome');
    const erroEmail = document.getElementById('erroEmail');
    if (erroNome) erroNome.textContent = '';
    if (erroEmail) erroEmail.textContent = '';

    const nome = document.getElementById('portalInputNome').value.trim();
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
      if (el) { el.style.display = 'flex'; setTimeout(function () { el.style.display = 'none'; }, 4000); }
    } else {
      const el = document.getElementById('feedbackErro');
      const elMsg = document.getElementById('feedbackErroMsg');
      if (el) { if (elMsg) elMsg.textContent = msg; el.style.display = 'flex'; }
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
    Array.from(el.options).forEach(function (opt) { opt.selected = opt.value === val; });
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val || '—';
  }

});

// Aplica máscara brasileira progressiva: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
function formatarTelefone(valor) {
  var d = valor.replace(/\D/g, '').substring(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return '(' + d;
  if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
  if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
  return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
}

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
