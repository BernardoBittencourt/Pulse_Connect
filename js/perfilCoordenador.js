document.addEventListener('DOMContentLoaded', function() {

  // No sistema real, o ID do coordenador viria do login/sessão
  const coordId = localStorage.getItem('usuarioId') || 1; 

  let coordenador = {};
  let modoEdicao = false;

  // =============================================
  // BUSCAR DADOS DO COORDENADOR (API)
  // =============================================
  async function carregarPerfil() {
    try {
      // Usando rota de usuários já que não há uma específica de coordenador mapeada
      const response = await fetch(`/usuarios/${coordId}`);
      if (!response.ok) throw new Error('Erro ao carregar dados do coordenador');
      
      const data = await response.json();
      
      coordenador = {
        nome: data.nome,
        email: data.email,
        telefone: data.telefone || '(11) 99999-9999',
        cargo: data.cargo || 'Coordenador Pulse Mais',
        area: data.area_atuacao || 'Educação',
        admissao: data.data_admissao || '2023-01-01',
        cidade: data.cidade_nascimento || 'Não informado',
        estado: data.estado_nascimento || 'UF'
      };

      preencherDados();
    } catch (error) {
      console.warn('Erro ao carregar da API, usando dados locais:', error);
      // Fallback para dados locais se API falhar
      coordenador = JSON.parse(localStorage.getItem('perfil_coordenador')) || {
        nome: 'Carlos Eduardo',
        email: 'carlos.coord@pulsemais.com.br',
        telefone: '(11) 91234-5678',
        cargo: 'Coordenador de Impacto Social',
        area: 'Educação e Tecnologia',
        admissao: '2023-03-15',
        cidade: 'Curitiba',
        estado: 'PR'
      };
      preencherDados();
    }
  }

  function formatarData(dataStr) {
    if (!dataStr) return 'Não informada';
    const partes = dataStr.split('T')[0].split('-');
    if (partes.length !== 3) return dataStr;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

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
  }

  // =============================================
  // LÓGICA DE EDIÇÃO
  // =============================================
  const btnEditar = document.getElementById('btnEditarCoord');

  btnEditar.addEventListener('click', function() {
    if (!modoEdicao) {
      entrarModoEdicao();
    } else {
      salvarAlteracoes();
    }
  });

  function entrarModoEdicao() {
    modoEdicao = true;
    btnEditar.textContent = 'Salvar Alterações';
    btnEditar.classList.remove('btn--outline');
    btnEditar.classList.add('btn--accent');

    document.getElementById('coordNome').innerHTML     = `<input type="text" id="editNome" value="${coordenador.nome}" class="form-input-edit">`;
    document.getElementById('coordEmail').innerHTML    = `<input type="email" id="editEmail" value="${coordenador.email}" class="form-input-edit">`;
    document.getElementById('coordTelefone').innerHTML = `<input type="text" id="editTelefone" value="${coordenador.telefone}" class="form-input-edit">`;
    document.getElementById('coordCargo').innerHTML    = `<input type="text" id="editCargo" value="${coordenador.cargo}" class="form-input-edit">`;
    document.getElementById('coordArea').innerHTML     = `<input type="text" id="editArea" value="${coordenador.area}" class="form-input-edit">`;
    document.getElementById('coordAdmissao').innerHTML = `<input type="date" id="editAdmissao" value="${coordenador.admissao.split('T')[0]}" class="form-input-edit">`;
    document.getElementById('coordCidade').innerHTML   = `<input type="text" id="editCidade" value="${coordenador.cidade}" class="form-input-edit">`;
    document.getElementById('coordEstado').innerHTML   = `<input type="text" id="editEstado" value="${coordenador.estado}" class="form-input-edit">`;
  }

  async function salvarAlteracoes() {
    const dados = {
      nome: document.getElementById('editNome').value,
      email: document.getElementById('editEmail').value,
      telefone: document.getElementById('editTelefone').value,
      cargo: document.getElementById('editCargo').value,
      area_atuacao: document.getElementById('editArea').value,
      data_admissao: document.getElementById('editAdmissao').value,
      cidade_nascimento: document.getElementById('editCidade').value,
      estado_nascimento: document.getElementById('editEstado').value
    };

    try {
      const response = await fetch(`/usuarios/${coordId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
      });

      if (!response.ok) throw new Error('Erro ao salvar no banco');

      // Atualiza localmente
      Object.assign(coordenador, {
        nome: dados.nome,
        email: dados.email,
        telefone: dados.telefone,
        cargo: dados.cargo,
        area: dados.area_atuacao,
        admissao: dados.data_admissao,
        cidade: dados.cidade_nascimento,
        estado: dados.estado_nascimento
      });

      localStorage.setItem('perfil_coordenador', JSON.stringify(coordenador));
      
      modoEdicao = false;
      btnEditar.disabled = false;
      btnEditar.textContent = 'Editar Perfil';
      
      preencherDados();
      alert('Perfil sincronizado com o banco de dados!');

    } catch (error) {
      console.error(error);
      alert('Erro ao salvar alterações no servidor.');
    }
  }

  carregarPerfil();

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}
