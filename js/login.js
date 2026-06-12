/**
 * login.js — Autenticação passwordless do Portal Pulse Mais.
 *
 * Fluxo:
 *  1. Se sessão JWT ainda for válida, redireciona direto para a área do perfil.
 *  2. Usuário informa e-mail → POST /auth/login.
 *  3. Backend valida e-mail, determina perfil e retorna { token, usuario }.
 *  4. Frontend persiste sessão via Auth.setSession() e redireciona por perfil.
 *
 * Fallback do mentor: enquanto o mentor não estiver cadastrado no Supabase,
 * o e-mail mentor@pulsemais.org.br usa um mock local (ver bloco catch).
 * Quando o mentor for cadastrado, o /auth/login passa a respondê-lo e o mock
 * deixa de ser acionado automaticamente.
 *
 * Depende de: auth.js (carregado antes deste arquivo)
 */
document.addEventListener('DOMContentLoaded', function () {

  const form         = document.getElementById('loginForm');
  const mensagemErro = document.getElementById('mensagemErro');
  const btnEntrar    = document.getElementById('btnEntrar');

  // Se já houver sessão JWT válida, restaura as chaves legadas e redireciona
  if (Auth.isAuthenticated()) {
    const sessao = Auth.getUsuario();
    if (sessao) {
      restaurarChavesLegadas(sessao);
      redirecionarPorPerfil(sessao.perfil);
      return;
    }
  }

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
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'E-mail não encontrado. Verifique e tente novamente.');
      }

      // Sessão JWT + chaves legadas usadas pelas páginas existentes
      Auth.setSession(data.token, data.usuario);
      restaurarChavesLegadas(data.usuario);
      redirecionarPorPerfil(data.usuario.perfil);

    } catch (err) {
      // Fallback do mentor enquanto não há cadastro no Supabase
      if (email === 'mentor@pulsemais.org.br') {
        localStorage.setItem('nomeUsuario',   'Ana Oliveira');
        localStorage.setItem('perfilUsuario', 'mentor');
        localStorage.setItem('idUsuario',     '1');
        window.location.href = 'pages/homepageMentor.html';
        return;
      }

      exibirErro(err.message || 'Erro ao conectar. Tente novamente.');
      btnEntrar.textContent = 'Entrar';
      btnEntrar.disabled = false;
    }
  });

  /**
   * Grava as chaves de localStorage que as páginas legadas esperam, conforme
   * o perfil. auth.js (setSession) já grava token, nomeUsuario, perfilUsuario
   * e idAluno; aqui cobrimos as chaves específicas de coordenador e mentor.
   */
  function restaurarChavesLegadas(usuario) {
    const id = String(usuario.id_usuario || '');
    localStorage.setItem('nomeUsuario',   usuario.nome   || '');
    localStorage.setItem('perfilUsuario', usuario.perfil || '');

    if (usuario.perfil === 'coordenador') {
      localStorage.setItem('usuarioId',    id);                 // lido por perfilCoordenador.js
      localStorage.setItem('emailUsuario', usuario.email || '');
    } else {
      localStorage.removeItem('usuarioId'); // evita que aluno/mentor seja tratado como coordenador
    }

    if (usuario.perfil === 'mentor') {
      localStorage.setItem('idUsuario', id); // lido por homepageMentor.js e agendaMentorias.js
    }
  }

  function redirecionarPorPerfil(perfil) {
    const destinos = {
      'aluno':       'pages/homepageAluno.html',
      'exaluno':     'pages/homepageExAluno.html',
      'mentor':      'pages/homepageMentor.html',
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
