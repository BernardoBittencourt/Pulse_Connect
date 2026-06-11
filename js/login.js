document.addEventListener('DOMContentLoaded', function () {

  const form         = document.getElementById('loginForm');
  const mensagemErro = document.getElementById('mensagemErro');
  const btnEntrar    = document.getElementById('btnEntrar');

  // Se já estiver autenticado, redireciona direto para a área correta
  if (Auth.isAuthenticated()) {
    const usuario = Auth.getUsuario();
    redirecionarPorPerfil(usuario.perfil);
    return;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const senha = document.getElementById('senha').value;

    if (!email || senha.length < 6) {
      exibirErro('Informe um e-mail válido e senha com no mínimo 6 caracteres.');
      return;
    }

    btnEntrar.textContent = 'Entrando...';
    btnEntrar.disabled = true;
    ocultarErro();

    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Credenciais inválidas. Verifique e tente novamente.');
      }

      Auth.setSession(data.token, data.usuario);
      redirecionarPorPerfil(data.usuario.perfil);

    } catch (err) {
      exibirErro(err.message || 'Erro ao conectar. Tente novamente.');
    } finally {
      btnEntrar.textContent = 'Entrar';
      btnEntrar.disabled = false;
    }
  });

  function redirecionarPorPerfil(perfil) {
    const destinos = {
      'aluno':       'pages/homepageAluno.html',
      'exaluno':     'pages/homepageExAluno.html',
      'mentor':      'pages/homepage.html',
      'coordenador': 'pages/homepage.html',
    };
    window.location.href = destinos[perfil] || 'pages/homepage.html';
  }

  function exibirErro(msg) {
    if (mensagemErro) {
      mensagemErro.textContent = msg;
      mensagemErro.style.display = 'block';
    }
  }

  function ocultarErro() {
    if (mensagemErro) {
      mensagemErro.style.display = 'none';
    }
  }

});
