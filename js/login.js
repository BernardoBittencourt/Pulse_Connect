/**
 * login.js — Autenticação passwordless do Portal Pulse Mais.
 *
 * Fluxo:
 *  1. Se sessão JWT ainda for válida, redireciona direto para a área do perfil.
 *  2. Usuário informa e-mail → POST /auth/login.
 *  3. Backend valida e-mail, determina perfil e retorna { token, usuario }.
 *  4. Frontend persiste sessão via Auth.setSession() e redireciona por perfil.
 *
 * Depende de: auth.js (carregado antes deste arquivo)
 */
document.addEventListener('DOMContentLoaded', function () {

  // Redireciona se já houver sessão válida e restaura chaves legadas
  if (Auth.isAuthenticated()) {
    const sessao = Auth.getUsuario();
    if (sessao) {
      localStorage.setItem('nomeUsuario',   sessao.nome   || '');
      localStorage.setItem('perfilUsuario', sessao.perfil || '');
      localStorage.setItem('usuarioId',     String(sessao.id_usuario || ''));
      redirecionarPorPerfil(sessao.perfil);
      return;
    }
  }

  const form         = document.getElementById('loginForm');
  const mensagemErro = document.getElementById('mensagemErro');
  const btnEntrar    = document.getElementById('btnEntrar');

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    ocultarErro();

    const email = document.getElementById('email').value.trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      exibirErro('Informe um e-mail válido.');
      return;
    }

    btnEntrar.textContent = 'Entrando...';
    btnEntrar.disabled = true;

    try {
      const res  = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'E-mail não encontrado. Verifique e tente novamente.');
      }

      Auth.setSession(data.token, data.usuario);

      // Chaves legadas usadas pelas páginas do coordenador/mentor
      localStorage.setItem('nomeUsuario',   data.usuario.nome   || '');
      localStorage.setItem('perfilUsuario', data.usuario.perfil || '');
      localStorage.setItem('usuarioId',     String(data.usuario.id_usuario || ''));

      redirecionarPorPerfil(data.usuario.perfil);

    } catch (err) {
      exibirErro(err.message || 'Erro ao conectar. Tente novamente.');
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
      mensagemErro.textContent = msg || 'E-mail não encontrado.';
      mensagemErro.style.display = 'block';
    }
  }

  function ocultarErro() {
    if (mensagemErro) mensagemErro.style.display = 'none';
  }

});
