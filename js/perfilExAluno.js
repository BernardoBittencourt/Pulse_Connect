document.addEventListener('DOMContentLoaded', function () {

  // ID do ex-aluno logado (gravado no login). Sem ID não há como buscar dados reais.
  const idAluno = localStorage.getItem('idAluno');

  // Cache local dos campos profissionais. Funciona como fallback enquanto a
  // migration 002 (colunas do Portal na tabela `aluno`) não estiver aplicada:
  // assim as edições já aparecem e persistem no navegador. Quando as colunas
  // existirem, o valor do banco tem precedência (ver normalizar()).
  const CACHE_KEY = 'perfilExtra_' + idAluno;

  let exAluno = {};        // estado atual exibido
  let modoEdicao = false;

  const btnEditar = document.getElementById('btnEditarEx');
  const feedback = document.getElementById('feedbackPerfil');

  if (!idAluno) {
    erro('Sessão não identificada. Faça login novamente.');
    if (btnEditar) btnEditar.disabled = true;
  } else {
    carregarPerfil();
  }

  // ---- GET: carrega dados reais do banco (/alunos/:id/portal) ----
  function carregarPerfil() {
    fetch('/alunos/' + idAluno + '/portal')
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (dados) {
        exAluno = normalizar(dados);
        preencherDados();
      })
      .catch(function () {
        erro('Não foi possível carregar seus dados do servidor.');
        if (btnEditar) btnEditar.disabled = true;
      });
  }

  // Achata a resposta { ...aluno, usuario:{...} } em um objeto único de exibição.
  // Para os campos profissionais, o valor do banco tem precedência; se a coluna
  // ainda não existir (migration pendente), usa o cache local.
  function normalizar(d) {
    const u = d.usuario || {};
    const cache = lerCache();
    const pick = function (dbVal, cacheVal) {
      return (dbVal !== undefined && dbVal !== null && dbVal !== '') ? dbVal : (cacheVal || '');
    };
    let disp;
    if (d.disponibilidade_mentoria === true) disp = 'Sim';
    else if (d.disponibilidade_mentoria === false) disp = 'Não';
    else disp = (cache.disponibilidade_mentoria === 'Sim' ? 'Sim' : 'Não');

    return {
      nome: u.nome || '',
      email: u.email || '',
      telefone: pick(d.telefone, cache.telefone),
      empresa_atual: pick(d.empresa_atual, cache.empresa_atual),
      cargo_atual: pick(d.cargo_atual, cache.cargo_atual),
      area_interesse: pick(d.area_interesse, cache.area_interesse),
      disponibilidade_mentoria: disp,
      data_formatura: d.data_formatura || ''
    };
  }

  function lerCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY)) || {}; }
    catch (e) { return {}; }
  }

  function salvarCache(obj) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(obj)); } catch (e) { /* ignora */ }
  }

  function preencherDados() {
    setText('exNome', exAluno.nome);
    setText('exEmail', exAluno.email);
    setText('exTelefone', exAluno.telefone);
    setText('exCargo', exAluno.cargo_atual);
    setText('exEmpresa', exAluno.empresa_atual);
    setText('exArea', exAluno.area_interesse);
    setText('exMentoria', exAluno.disponibilidade_mentoria);
    setText('exFormatura', formatarData(exAluno.data_formatura));

    if (exAluno.nome) localStorage.setItem('nomeUsuario', exAluno.nome.split(' ')[0]);
  }

  // ---- Alternância visualização / edição ----
  btnEditar.addEventListener('click', function () {
    if (!modoEdicao) entrarModoEdicao();
    else salvarAlteracoes();
  });

  function entrarModoEdicao() {
    modoEdicao = true;
    limparFeedback();
    btnEditar.textContent = 'Salvar Alterações';

    setInput('exNome', 'editNome', exAluno.nome, 'text');
    setInput('exEmail', 'editEmail', exAluno.email, 'email');
    setInput('exTelefone', 'editTelefone', exAluno.telefone, 'tel');
    setInput('exCargo', 'editCargo', exAluno.cargo_atual, 'text');
    setInput('exEmpresa', 'editEmpresa', exAluno.empresa_atual, 'text');
    setInput('exArea', 'editArea', exAluno.area_interesse, 'text');

    const sel = exAluno.disponibilidade_mentoria === 'Sim' ? 'Sim' : 'Não';
    document.getElementById('exMentoria').innerHTML =
      '<select id="editMentoria" class="form-input-edit">' +
      '<option value="Sim"' + (sel === 'Sim' ? ' selected' : '') + '>Sim</option>' +
      '<option value="Não"' + (sel === 'Não' ? ' selected' : '') + '>Não</option>' +
      '</select>';

    // data_formatura permanece somente leitura (dado institucional)
  }

  // ---- PUT: grava no banco (/alunos/:id/portal) ----
  function salvarAlteracoes() {
    const dados = {
      nome: valOf('editNome'),
      email: valOf('editEmail'),
      telefone: valOf('editTelefone'),
      cargo_atual: valOf('editCargo'),
      empresa_atual: valOf('editEmpresa'),
      area_interesse: valOf('editArea'),
      disponibilidade_mentoria: valOf('editMentoria') === 'Sim'
    };

    if (!dados.nome) { erro('O nome é obrigatório.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) { erro('Informe um e-mail válido.'); return; }

    btnEditar.disabled = true;
    btnEditar.textContent = 'Salvando...';

    fetch('/alunos/' + idAluno + '/portal', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    })
      .then(function (r) {
        return r.json().then(function (body) { return { ok: r.ok, status: r.status, body: body }; });
      })
      .then(function (resp) {
        modoEdicao = false;
        btnEditar.textContent = 'Editar Perfil';
        if (resp.ok) {
          // guarda os campos profissionais no cache local (fallback enquanto a
          // migration não está aplicada); o GET seguinte dá precedência ao banco.
          salvarCache({
            telefone: dados.telefone,
            empresa_atual: dados.empresa_atual,
            cargo_atual: dados.cargo_atual,
            area_interesse: dados.area_interesse,
            disponibilidade_mentoria: dados.disponibilidade_mentoria ? 'Sim' : 'Não'
          });
          carregarPerfil();   // recarrega → a tela reflete exatamente o que foi gravado
          ok('Perfil atualizado com sucesso!');
        } else {
          preencherDados();
          erro(resp.body && resp.body.error ? resp.body.error : 'Erro ao salvar.');
        }
      })
      .catch(function () {
        modoEdicao = false;
        btnEditar.textContent = 'Editar Perfil';
        preencherDados();
        erro('Erro de conexão com o servidor.');
      })
      .finally(function () {
        btnEditar.disabled = false;
      });
  }

  // ---- Helpers ----
  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = (val === '' || val == null) ? '—' : val;
  }

  function setInput(idCell, idInput, val, tipo) {
    const el = document.getElementById(idCell);
    if (el) el.innerHTML = '<input type="' + tipo + '" id="' + idInput + '" class="form-input-edit" value="' + escAttr(val || '') + '">';
  }

  function valOf(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function escAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  function ok(msg) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.className = 'perfil-feedback perfil-feedback--ok';
    setTimeout(limparFeedback, 4000);
  }

  function erro(msg) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.className = 'perfil-feedback perfil-feedback--erro';
  }

  function limparFeedback() {
    if (feedback) { feedback.textContent = ''; feedback.className = 'perfil-feedback'; }
  }

  function formatarData(isoDate) {
    if (!isoDate) return '—';
    const p = String(isoDate).split('T')[0].split('-');
    if (p.length !== 3) return isoDate;
    return p[2] + '/' + p[1] + '/' + p[0];
  }
});

function previewFoto(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      // persiste a foto e aplica em todos os pontos (foto do perfil + avatar da sidebar)
      try { localStorage.setItem('fotoUsuario', e.target.result); } catch (err) { /* ignora */ }
      if (typeof window.aplicarFotoUsuario === 'function') {
        window.aplicarFotoUsuario();
      } else {
        const foto = document.getElementById('perfilFoto');
        if (foto) foto.src = e.target.result;
      }
    };
    reader.readAsDataURL(input.files[0]);
  }
}

function logout() {
  if (confirm('Deseja realmente sair?')) {
    ['pulsemais_token', 'pulsemais_usuario', 'nomeUsuario', 'perfilUsuario', 'idAluno', 'usuarioId', 'emailUsuario']
      .forEach(function (k) { localStorage.removeItem(k); });
    window.location.href = '../index.html';
  }
}
