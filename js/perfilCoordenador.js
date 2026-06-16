document.addEventListener('DOMContentLoaded', function() {

  const fotoSalva = localStorage.getItem('fotoCoord');
  if (fotoSalva) {
    const perfilFoto = document.getElementById('perfilFoto');
    if (perfilFoto) perfilFoto.src = fotoSalva;
    const sidebarAvatar = document.querySelector('.sidebar__avatar');
    if (sidebarAvatar) sidebarAvatar.src = fotoSalva;
    const btnRemover = document.getElementById('btnRemoverFoto');
    if (btnRemover) btnRemover.style.display = '';
  }

  const coordId = localStorage.getItem('usuarioId');
  if (!coordId) {
    window.location.href = '../index.html';
    return;
  }

  let coordenador = {};
  let modoEdicao = false;

  // Busca os dados do coordenador logado via GET /usuarios/:id e preenche a tela
  async function carregarPerfil() {
    try {
      const response = await fetch('/usuarios/' + coordId);
      if (!response.ok) throw new Error('Erro ao carregar dados');

      const data = await response.json();
      const c = data.coordenador || {};

      coordenador = {
        nome:     data.nome  || '',
        email:    data.email || '',
        telefone: c.telefone          || 'Não informado',
        cargo:    c.cargo             || 'Não informado',
        area:     c.area              || 'Não informado',
        admissao: c.data_admissao     || '',
        cidade:   c.cidade_nascimento || 'Não informado',
        estado:   c.estado_nascimento || 'Não informado'
      };

      preencherDados();
    } catch (error) {
      console.error('Erro ao carregar perfil do coordenador:', error);
    }
  }

  // Formata uma data ISO (YYYY-MM-DD ou com T) para o padrão DD/MM/YYYY
  function formatarData(dataStr) {
    if (!dataStr) return 'Não informada';
    const partes = dataStr.split('T')[0].split('-');
    if (partes.length !== 3) return dataStr;
    return partes[2] + '/' + partes[1] + '/' + partes[0];
  }

  // Preenche todos os campos de exibição com os dados do objeto coordenador
  function preencherDados() {
    document.getElementById('coordNome').textContent     = coordenador.nome;
    document.getElementById('coordEmail').textContent    = coordenador.email;
    document.getElementById('coordTelefone').textContent = coordenador.telefone;
    document.getElementById('coordCargo').textContent    = coordenador.cargo;
    document.getElementById('coordArea').textContent     = coordenador.area;
    document.getElementById('coordAdmissao').textContent = formatarData(coordenador.admissao);
    document.getElementById('coordCidade').textContent   = coordenador.cidade;
    document.getElementById('coordEstado').textContent   = coordenador.estado;

    localStorage.setItem('nomeUsuario', coordenador.nome);
    const sidebarName = document.getElementById('nomeCoord');
    if (sidebarName) sidebarName.textContent = coordenador.nome;
  }

  const btnEditar = document.getElementById('btnEditarCoord');

  // Alterna entre modo de visualização e modo de edição ao clicar no botão
  btnEditar.addEventListener('click', function() {
    if (!modoEdicao) {
      entrarModoEdicao();
    } else {
      salvarAlteracoes();
    }
  });

  // Substitui os textos estáticos por inputs preenchidos com os valores atuais
  function entrarModoEdicao() {
    modoEdicao = true;
    btnEditar.textContent = 'Salvar Alterações';
    btnEditar.classList.remove('btn--outline');
    btnEditar.classList.add('btn--accent');

    const admissaoVal = coordenador.admissao ? coordenador.admissao.split('T')[0] : '';

    document.getElementById('coordNome').innerHTML     = inp('text',  'editNome',     coordenador.nome);
    document.getElementById('coordEmail').innerHTML    = inp('email', 'editEmail',    coordenador.email);
    document.getElementById('coordTelefone').innerHTML = inp('text',  'editTelefone', naoInfo(coordenador.telefone));
    document.getElementById('coordCargo').innerHTML    = inp('text',  'editCargo',    naoInfo(coordenador.cargo));
    document.getElementById('coordArea').innerHTML     = inp('text',  'editArea',     naoInfo(coordenador.area));
    document.getElementById('coordAdmissao').innerHTML = inp('date',  'editAdmissao', admissaoVal);
    document.getElementById('coordCidade').innerHTML   = inp('text',  'editCidade',   naoInfo(coordenador.cidade));
    document.getElementById('coordEstado').innerHTML   = inp('text',  'editEstado',   naoInfo(coordenador.estado));
  }

  // Gera a string HTML de um input genérico para uso no modo de edição
  function inp(type, id, value) {
    return '<input type="' + type + '" id="' + id + '" value="' + esc(value) + '" class="form-input-edit">';
  }

  // Escapa aspas duplas para uso seguro em atributos HTML
  function esc(str) {
    return String(str || '').replace(/"/g, '&quot;');
  }

  // Retorna string vazia se o valor for um placeholder "Não informado"
  function naoInfo(val) {
    return (val === 'Não informado' || val === 'Não informada') ? '' : val;
  }

  // Coleta os dados dos inputs e envia via PUT /usuarios/:id; atualiza a tela em caso de sucesso
  async function salvarAlteracoes() {
    const dados = {
      nome:              document.getElementById('editNome').value,
      email:             document.getElementById('editEmail').value,
      telefone:          document.getElementById('editTelefone').value,
      cargo:             document.getElementById('editCargo').value,
      area:              document.getElementById('editArea').value,
      data_admissao:     document.getElementById('editAdmissao').value || null,
      cidade_nascimento: document.getElementById('editCidade').value,
      estado_nascimento: document.getElementById('editEstado').value
    };

    btnEditar.textContent = 'Salvando...';
    btnEditar.disabled = true;

    try {
      const response = await fetch('/usuarios/' + coordId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });

      if (!response.ok) throw new Error('Erro ao salvar');

      coordenador.nome     = dados.nome;
      coordenador.email    = dados.email;
      coordenador.telefone = dados.telefone || 'Não informado';
      coordenador.cargo    = dados.cargo    || 'Não informado';
      coordenador.area     = dados.area     || 'Não informado';
      coordenador.admissao = dados.data_admissao || '';
      coordenador.cidade   = dados.cidade_nascimento || 'Não informado';
      coordenador.estado   = dados.estado_nascimento || 'Não informado';

      modoEdicao = false;
      btnEditar.disabled = false;
      btnEditar.textContent = 'Editar Perfil';
      btnEditar.classList.remove('btn--accent');
      btnEditar.classList.add('btn-verde');

      preencherDados();
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar alterações. Tente novamente.');
      btnEditar.disabled = false;
      btnEditar.textContent = 'Salvar Alterações';
    }
  }

  carregarPerfil();

});

// Comprime a imagem selecionada (máx. 300px, JPEG 85%) e salva em localStorage e na tela
function previewFotoCoord(input) {
  if (!input.files || !input.files[0]) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      const MAX = 300;
      const ratio = Math.min(MAX / img.width, MAX / img.height, 1);
      const canvas = document.createElement('canvas');
      canvas.width  = Math.round(img.width  * ratio);
      canvas.height = Math.round(img.height * ratio);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL('image/jpeg', 0.85);

      try { localStorage.setItem('fotoCoord', compressed); } catch (_) {}

      const perfilFoto = document.getElementById('perfilFoto');
      if (perfilFoto) perfilFoto.src = compressed;
      const sidebarAvatar = document.querySelector('.sidebar__avatar');
      if (sidebarAvatar) sidebarAvatar.src = compressed;
      const btnRemover = document.getElementById('btnRemoverFoto');
      if (btnRemover) btnRemover.style.display = '';
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(input.files[0]);
}

// Remove a foto do coordenador do localStorage e restaura o avatar padrão
function limparFotoCoord() {
  localStorage.removeItem('fotoCoord');
  const avatar = '../assets/images/avatar.png';
  const perfilFoto = document.getElementById('perfilFoto');
  if (perfilFoto) perfilFoto.src = avatar;
  const sidebarAvatar = document.querySelector('.sidebar__avatar');
  if (sidebarAvatar) sidebarAvatar.src = avatar;
  const btnRemover = document.getElementById('btnRemoverFoto');
  if (btnRemover) btnRemover.style.display = 'none';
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
