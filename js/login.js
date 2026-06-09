// Aguarda o DOM carregar antes de executar
document.addEventListener('DOMContentLoaded', function() {

  // Pega o formulário pelo ID
  const form = document.getElementById('loginForm');
  const mensagemErro = document.getElementById('mensagemErro');
  const btnEntrar = document.getElementById('btnEntrar');

  // Quando o formulário for enviado...
  form.addEventListener('submit', function(e) {
    // Evita o recarregamento da página (comportamento padrão do form)
    e.preventDefault();

    // Pega os valores digitados nos campos
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;

    // Feedback visual: desabilita o botão enquanto "processa"
    btnEntrar.textContent = 'Entrando...';
    btnEntrar.disabled = true;

    // Simula uma verificação (aqui você conectará com o backend depois)
    // Credenciais de teste: qualquer email + senha com 6+ caracteres
    setTimeout(function() {

      if (email && senha.length >= 6) {
        // Salva o nome do usuário no navegador (para usar nas outras páginas)
        localStorage.setItem('nomeUsuario', 'Carlos');
        localStorage.setItem('perfilUsuario', 'coordenador');

        // Redireciona para a homepage
        window.location.href = 'pages/homepage.html';

      } else {
        // Mostra a mensagem de erro
        mensagemErro.style.display = 'block';
        btnEntrar.textContent = 'Entrar';
        btnEntrar.disabled = false;
      }

    }, 800); // 800ms de espera simulada
  });

});