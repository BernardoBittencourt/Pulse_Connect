document.addEventListener('DOMContentLoaded', function() {

  // Pega o ID da URL
  const urlParams = new URLSearchParams(window.location.search);
  const alunoId = urlParams.get('id');

  if (!alunoId) {
    alert('ID do aluno não informado');
    window.location.href = 'alunos.html';
    return;
  }

  // Sidebar
  const nomeUsuario = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nomeUsuario;

  let aluna = {};
  let modoEdicao = false;

  // =============================================
  // BUSCAR DADOS DO BANCO (API)
  // =============================================
  async function carregarPerfil() {
    try {
      const response = await fetch(`/alunos/${alunoId}/perfil`);
      if (!response.ok) throw new Error('Aluno não encontrado');
      
      const data = await response.json();
      
      // Normaliza os dados para o objeto interno
      aluna = {
        id: data.usuario.id_usuario,
        nome: data.usuario.nome,
        email: data.usuario.email,
        cpf: data.usuario.cpf,
        telefone: data.telefone || 'Não informado',
        dataNascimento: data.data_nascimento || '',
        cidade: data.cidade_nascimento || '',
        estado: data.estado_nascimento || '',
        programa: data.programa_ingresso || 'Não informado',
        dataIngresso: data.data_ingresso || '',
        escolaridade: data.escolaridade || 'Não informado',
        statusProfissional: data.status_profissional || 'Não informado',
        observacoes: data.observacoes || 'Nenhuma observação registrada.'
      };

      preencherDados();
    } catch (error) {
      console.error(error);
      alert('Erro ao carregar perfil do aluno');
      window.location.href = 'alunos.html';
    }
  }

  function formatarData(dataStr) {
    if (!dataStr) return 'Não informada';
    const partes = dataStr.split('T')[0].split('-'); // Lida com formatos ISO e YYYY-MM-DD
    if (partes.length !== 3) return dataStr;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  function preencherDados() {
    document.getElementById('perfilNome').textContent        = aluna.nome;
    document.getElementById('perfilCpf').textContent         = aluna.cpf;
    document.getElementById('perfilEmail').textContent       = aluna.email;
    document.getElementById('perfilTelefone').textContent    = aluna.telefone;
    document.getElementById('perfilDataNascimento').textContent = formatarData(aluna.dataNascimento);
    document.getElementById('perfilCidade').textContent      = aluna.cidade;
    document.getElementById('perfilEstado').textContent      = aluna.estado;
    
    document.getElementById('perfilPrograma').textContent    = aluna.programa;
    document.getElementById('perfilDataIngresso').textContent = formatarData(aluna.dataIngresso);
    document.getElementById('perfilEscolaridade').textContent = aluna.escolaridade;
    document.getElementById('perfilStatusProfissional').textContent = aluna.statusProfissional;
    
    document.getElementById('perfilObservacoes').textContent = aluna.observacoes;
    document.getElementById('nomeExcluir').textContent       = aluna.nome;

    // Atualiza a foto se houver
    if (aluna.foto_url) {
      const img = document.getElementById('perfilFoto');
      img.src = aluna.foto_url;
      img.style.objectFit = 'cover';
    }
  }

  // =============================================
  // LÓGICA DE EDIÇÃO
  // =============================================
  const btnEditar = document.getElementById('btnEditar');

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

    // Transforma campos em inputs (somente os editáveis pela API de Aluno)
    document.getElementById('perfilNome').innerHTML = `<input type="text" id="editNome" value="${aluna.nome}" class="form-input-edit">`;
    document.getElementById('perfilTelefone').innerHTML = `<input type="text" id="editTelefone" value="${aluna.telefone}" class="form-input-edit">`;
    document.getElementById('perfilDataNascimento').innerHTML = `<input type="date" id="editDataNascimento" value="${aluna.dataNascimento ? aluna.dataNascimento.split('T')[0] : ''}" class="form-input-edit">`;
    document.getElementById('perfilCidade').innerHTML = `<input type="text" id="editCidade" value="${aluna.cidade}" class="form-input-edit">`;
    document.getElementById('perfilEstado').innerHTML = `<input type="text" id="editEstado" value="${aluna.estado}" class="form-input-edit">`;
    
    document.getElementById('perfilDataIngresso').innerHTML = `<input type="date" id="editDataIngresso" value="${aluna.dataIngresso ? aluna.dataIngresso.split('T')[0] : ''}" class="form-input-edit">`;
    document.getElementById('perfilEscolaridade').innerHTML = `<input type="text" id="editEscolaridade" value="${aluna.escolaridade}" class="form-input-edit">`;
    document.getElementById('perfilStatusProfissional').innerHTML = `<input type="text" id="editStatusProfissional" value="${aluna.statusProfissional}" class="form-input-edit">`;
    
    document.getElementById('perfilObservacoes').innerHTML = `<textarea id="editObservacoes" class="form-input-edit" style="height:200px;">${aluna.observacoes}</textarea>`;
  }

  async function salvarAlteracoes() {
    const dadosAtualizados = {
      // Nota: A API pode separar alteração de USUARIO e alteração de ALUNO
      // Para simplificar, enviamos tudo no PUT /alunos/:id
      nome: document.getElementById('editNome').value,
      telefone: document.getElementById('editTelefone').value,
      data_nascimento: document.getElementById('editDataNascimento').value,
      cidade_nascimento: document.getElementById('editCidade').value,
      estado_nascimento: document.getElementById('editEstado').value,
      data_ingresso: document.getElementById('editDataIngresso').value,
      escolaridade: document.getElementById('editEscolaridade').value,
      status_profissional: document.getElementById('editStatusProfissional').value,
      observacoes: document.getElementById('editObservacoes').value
    };

    btnEditar.textContent = 'Salvando no Banco...';
    btnEditar.disabled = true;

    try {
      const response = await fetch(`/alunos/${alunoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosAtualizados)
      });

      if (!response.ok) throw new Error('Erro ao atualizar dados');

      // Atualiza objeto local e UI
      Object.assign(aluna, {
        nome: dadosAtualizados.nome,
        telefone: dadosAtualizados.telefone,
        dataNascimento: dadosAtualizados.data_nascimento,
        cidade: dadosAtualizados.cidade_nascimento,
        estado: dadosAtualizados.estado_nascimento,
        dataIngresso: dadosAtualizados.data_ingresso,
        escolaridade: dadosAtualizados.escolaridade,
        statusProfissional: dadosAtualizados.status_profissional,
        observacoes: dadosAtualizados.observacoes
      });

      modoEdicao = false;
      btnEditar.disabled = false;
      btnEditar.textContent = 'Editar Dados';
      btnEditar.classList.remove('btn--accent');
      btnEditar.classList.add('btn--outline');
      
      preencherDados();
      alert('Alterações sincronizadas com o banco de dados!');

    } catch (error) {
      console.error(error);
      alert('Erro ao salvar no banco de dados. Tente novamente.');
      btnEditar.disabled = false;
      btnEditar.textContent = 'Salvar Alterações';
    }
  }

  // =============================================
  // MODAL DE EXCLUSÃO (Soft Delete)
  // =============================================
  const modal             = document.getElementById('modalExclusao');
  const btnExcluir        = document.getElementById('btnExcluir');
  const btnCancelar       = document.getElementById('btnCancelarExclusao');
  const btnConfirmar      = document.getElementById('btnConfirmarExclusao');

  btnExcluir.addEventListener('click', () => modal.classList.add('aberto'));
  btnCancelar.addEventListener('click', () => modal.classList.remove('aberto'));

  btnConfirmar.addEventListener('click', async function() {
    btnConfirmar.textContent = 'Desativando...';
    btnConfirmar.disabled = true;

    try {
      // DELETE na API realiza Soft Delete (ativo = false)
      const response = await fetch(`/alunos/${alunoId}`, { method: 'DELETE' });
      
      if (!response.ok) throw new Error('Erro ao desativar aluno');

      alert(`Perfil de ${aluna.nome} desativado com sucesso (Soft Delete).`);
      window.location.href = 'alunos.html';
    } catch (error) {
      console.error(error);
      alert('Erro ao excluir aluno do banco de dados.');
      btnConfirmar.disabled = false;
      btnConfirmar.textContent = 'Sim, excluir';
    }
  });

  // Inicialização
  carregarPerfil();

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}
