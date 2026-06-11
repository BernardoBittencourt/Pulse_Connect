/**
 * auth.js — Módulo de autenticação centralizado do Pulse Mais
 *
 * Responsabilidades:
 *  - Armazenar e recuperar o token JWT e dados do usuário (localStorage)
 *  - Proteger páginas autenticadas via requireAuth()
 *  - Encapsular todas as chamadas fetch com o header Authorization (apiFetch)
 *  - Encerrar sessão de forma consistente (logout)
 *
 * Todas as páginas do fluxo do aluno devem incluir este arquivo
 * como PRIMEIRO script antes de qualquer outro.
 *
 * Variáveis de sessão (localStorage):
 *  auth_token   → JWT assinado pelo backend (POST /auth/login)
 *  auth_usuario → JSON { id_usuario, nome, email, perfil }
 *
 * Compatibilidade legada (mantida para código existente):
 *  nomeUsuario, perfilUsuario, idAluno
 */
const Auth = (function () {
  const TOKEN_KEY = 'auth_token';
  const USER_KEY  = 'auth_usuario';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function getUsuario() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
      return null;
    }
  }

  /**
   * Persiste token e dados do usuário no localStorage.
   * Também preenche as chaves legadas (nomeUsuario, perfilUsuario, idAluno)
   * para manter compatibilidade com código que ainda as lê diretamente.
   */
  function setSession(token, usuario) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(usuario));
    localStorage.setItem('nomeUsuario', usuario.nome);
    localStorage.setItem('perfilUsuario', usuario.perfil);
    localStorage.setItem('idAluno', String(usuario.id_usuario));
  }

  /** Atualiza apenas os dados do usuário sem alterar o token. */
  function updateUsuario(changes) {
    const usuario = getUsuario();
    if (!usuario) return;
    const atualizado = Object.assign({}, usuario, changes);
    localStorage.setItem(USER_KEY, JSON.stringify(atualizado));
    localStorage.setItem('nomeUsuario', atualizado.nome);
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('nomeUsuario');
    localStorage.removeItem('perfilUsuario');
    localStorage.removeItem('idAluno');
  }

  function isAuthenticated() {
    const token = getToken();
    if (!token || !getUsuario()) return false;

    // Decodifica o payload do JWT (sem verificar assinatura — isso é feito no servidor)
    // para checar a expiração antes de fazer qualquer chamada à API.
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp && Date.now() >= payload.exp * 1000) {
        clearSession();
        return false;
      }
    } catch {
      clearSession();
      return false;
    }

    return true;
  }

  /**
   * Detecta se a página está dentro de /pages/ para calcular o caminho
   * correto de redirect para o index.html.
   */
  function baseUrl() {
    return window.location.pathname.includes('/pages/') ? '../' : '';
  }

  /**
   * Garante que o usuário está autenticado e com o perfil esperado.
   * Redireciona para o login silenciosamente se a verificação falhar.
   *
   * @param {string} [perfilEsperado] 'aluno' | 'exaluno' | 'mentor' | 'coordenador'
   * @returns {boolean} true se autenticado e autorizado
   */
  function requireAuth(perfilEsperado) {
    if (!isAuthenticated()) {
      window.location.replace(baseUrl() + 'index.html');
      return false;
    }
    if (perfilEsperado) {
      const usuario = getUsuario();
      if (usuario.perfil !== perfilEsperado) {
        clearSession();
        window.location.replace(baseUrl() + 'index.html');
        return false;
      }
    }
    return true;
  }

  /**
   * Wrapper de fetch que injeta automaticamente o header Authorization.
   * Em caso de 401, limpa a sessão e redireciona para o login.
   *
   * @param {string} url
   * @param {RequestInit} [options]
   * @returns {Promise<Response>}
   */
  async function apiFetch(url, options) {
    const token = getToken();
    const headers = Object.assign(
      { 'Content-Type': 'application/json' },
      (options && options.headers) || {}
    );
    if (token) {
      headers['Authorization'] = 'Bearer ' + token;
    }

    const response = await fetch(url, Object.assign({}, options, { headers }));

    if (response.status === 401) {
      clearSession();
      window.location.replace(baseUrl() + 'index.html');
      throw new Error('Sessão expirada. Faça login novamente.');
    }

    return response;
  }

  /** Encerra a sessão com confirmação e redireciona para o login. */
  function logout() {
    if (confirm('Deseja realmente sair?')) {
      clearSession();
      window.location.replace(baseUrl() + 'index.html');
    }
  }

  return {
    getToken,
    getUsuario,
    setSession,
    updateUsuario,
    clearSession,
    isAuthenticated,
    requireAuth,
    apiFetch,
    logout,
  };
})();
