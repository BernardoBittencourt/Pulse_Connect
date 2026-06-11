document.addEventListener('DOMContentLoaded', function () {

  const form = document.getElementById('perfilPortalForm');
  const btnSalvar = document.getElementById('btnSalvar');
  const btnCancelar = document.getElementById('btnCancelar');

  const idAluno = localStorage.getItem('idAluno');
  let dadosOriginais = {};

  if (!idAluno) {
    window.location.href = '../index.html';
    return;
  }

  // =============================================
  // CARREGAR DADOS REAIS DO BANCO (GET /alunos/:id/portal)
  // =============================================
  fetch('/alunos/' + idAluno + '/portal')
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (dados) {
      const u = dados.usuario || {};
      const aluno = {
        nome:              u.nome             || '',
        email:             u.email            || '',
        telefone:          dados.telefone     || '',
        status_profissional: dados.status_profissional || '',
        programa_ingresso: dados.programa_ingresso || '',
        data_ingresso:     dados.data_ingresso || ''
      };
      dadosOriginais = { ...aluno };
      preencherFormulario(aluno);
      preencherIdentidade(aluno);
    })
    .catch(function (err) {
      console.error('Erro ao carregar perfil do portal:', err);
      mostrarFeedback('erro', 'Não foi possível carregar seus dados do servidor.');
    });

  function preencherFormulario(aluno) {
    setValue('portalInputNome', aluno.nome);
    setValue('portalInputEmail', aluno.email);
    setValue('portalInputTelefone', aluno.telefone);
    setSelectValue('portalInputStatus', aluno.status_profissional);
    // somente-leitura
    setValue('portalRoPrograma', aluno.programa_ingresso);
    setValue('portalRoIngresso', formatarData(aluno.data_ingresso));
  }

  function preencherIdentidade(aluno) {
    setText('portalNome', aluno.nome);
    setText('portalEmailInfo', aluno.email);
    setText('portalTelInfo', aluno.telefone || '—');
  }

  // =============================================
  // SALVAR DADOS REAIS NO BANCO (PUT /alunos/:id/portal)
  // =============================================
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validarFormulario()) return;

    const dadosAtualizados = {
      nome:     document.getElementById('portalInputNome').value.trim(),
      email:    document.getElementById('portalInputEmail').value.trim(),
      telefone: document.getElementById('portalInputTelefone').value.trim()
    };

    btnSalvar.textContent = 'Salvando...';
    btnSalvar.disabled = true;

    fetch('/alunos/' + idAluno + '/portal', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dadosAtualizados)
    })
      .then(function (r) {
        return r.json().then(function (body) { return { ok: r.ok, body: body }; });
      })
      .then(function (resp) {
        if (resp.ok) {
          // Recarrega dados do banco para garantir sincronia
          const u = resp.body.usuario || resp.body;
          const atualizado = {
            nome:              resp.body.nome   || (u.nome  || dadosAtualizados.nome),
            email:             resp.body.email  || (u.email || dadosAtualizados.email),
            telefone:          dadosAtualizados.telefone,
            status_profissional: dadosOriginais.status_profissional,
            programa_ingresso: dadosOriginais.programa_ingresso,
            data_ingresso:     dadosOriginais.data_ingresso
          };
          dadosOriginais = { ...atualizado };
          preencherIdentidade(atualizado);
          localStorage.setItem('nomeUsuario', dadosAtualizados.nome.split(' ')[0]);
          mostrarFeedback('sucesso');
        } else {
          const msg = resp.body && resp.body.error ? resp.body.error : 'Erro ao salvar. Tente novamente.';
          mostrarFeedback('erro', msg);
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
      if (el) { el.style.display = 'flex'; setTimeout(function () { el.style.display = 'none'; }, 4000); }
    } else {
      const el    = document.getElementById('feedbackErro');
      const elMsg = document.getElementById('feedbackErroMsg');
      if (el) { if (elMsg) elMsg.textContent = msg || 'Erro ao salvar.'; el.style.display = 'flex'; }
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
