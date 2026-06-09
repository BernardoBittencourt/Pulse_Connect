document.addEventListener('DOMContentLoaded', function() {

  // Atualiza a sidebar
  const nome = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nome;

  // =============================================
  // DADOS DA ALUNA (futuramente virão da API)
  // =============================================
  const aluna = {
    id: 1,
    nome: 'Ana Beatriz',
    inicial: 'A',
    programa: 'Conectadas 2025',
    email: 'ana.beatriz@email.com',
    telefone: '(11) 98765-4321',
    cidade: 'São Paulo, SP',
    ingresso: 'Janeiro de 2025',
  };

  // Preenche os dados na página
  document.getElementById('perfilNome').textContent     = aluna.nome;
  document.getElementById('perfilPrograma').textContent = aluna.programa;
  document.getElementById('perfilEmail').textContent    = aluna.email;
  document.getElementById('perfilTelefone').textContent = aluna.telefone;
  document.getElementById('perfilCidade').textContent   = aluna.cidade;
  document.getElementById('perfilIngresso').textContent = aluna.ingresso;
  document.getElementById('nomeExcluir').textContent    = aluna.nome;

  // =============================================
  // MODAL DE EXCLUSÃO
  // =============================================
  const modal             = document.getElementById('modalExclusao');
  const btnExcluir        = document.getElementById('btnExcluir');
  const btnCancelar       = document.getElementById('btnCancelarExclusao');
  const btnConfirmar      = document.getElementById('btnConfirmarExclusao');

  // Abre o modal ao clicar em "Excluir Perfil"
  btnExcluir.addEventListener('click', function() {
    modal.classList.add('aberto');
  });

  // Fecha o modal ao clicar em "Cancelar"
  btnCancelar.addEventListener('click', function() {
    modal.classList.remove('aberto');
  });

  // Fecha o modal ao clicar fora dele
  modal.addEventListener('click', function(e) {
    if (e.target === modal) {
      modal.classList.remove('aberto');
    }
  });

  // Confirma a exclusão
  btnConfirmar.addEventListener('click', function() {
    btnConfirmar.textContent = 'Excluindo...';
    btnConfirmar.disabled = true;

    // Simula a exclusão (aqui chamaria a API)
    setTimeout(function() {
      alert(`Perfil de ${aluna.nome} desativado com sucesso.`);
      window.location.href = 'alunos.html';
    }, 1000);
  });

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}