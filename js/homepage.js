document.addEventListener('DOMContentLoaded', function() {

  const fotoCoord = localStorage.getItem('fotoCoord');
  if (fotoCoord) {
    const av = document.querySelector('.sidebar__avatar');
    if (av) av.src = fotoCoord;
  }

  // Pega o nome do usuário que foi salvo no login
  const nome = localStorage.getItem('nomeUsuario') || 'Coordenador(a)';

  // Atualiza a saudação e o nome na sidebar
  const saudacao = document.getElementById('saudacao');
  const subSaudacao = document.getElementById('subSaudacao');
  const nomeCoord = document.getElementById('nomeCoord');
  const avatarLetra = document.getElementById('avatarLetra');

  if (saudacao) saudacao.textContent = `Olá, ${nome}! Bom te ver por aqui.`;
  if (nomeCoord) nomeCoord.textContent = nome;
});

// Função de logout: remove dados salvos e volta para o login
function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.removeItem('pulsemais_token');
    localStorage.removeItem('pulsemais_usuario');
    localStorage.removeItem('nomeUsuario');
    localStorage.removeItem('perfilUsuario');
    localStorage.removeItem('usuarioId');
    window.location.href = '../index.html';
  }
}