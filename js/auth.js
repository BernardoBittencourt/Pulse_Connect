/**
 * auth.js — Utilitário central de autenticação do Portal Pulse Mais.
 *
 * Expõe o objeto global `Auth` com:
 *   Auth.setSession(token, usuario) → persiste sessão JWT
 *   Auth.clearSession()             → encerra sessão
 *   Auth.getToken()                 → token JWT atual
 *   Auth.getUsuario()               → dados do usuário autenticado
 *   Auth.isAuthenticated()          → token existe e não expirou
 *   Auth.fetch(url, options)        → fetch() autenticado com timeout e tratamento de 401
 *
 * Deve ser carregado ANTES de qualquer outro script da aplicação.
 *
 * Fluxo de autenticação:
 *   Login   → POST /auth/login → JWT (7 dias) → Auth.setSession()
 *   Guard   → Auth.isAuthenticated() + Auth.getUsuario().perfil
 *   Logout  → Auth.clearSession() → redirect /index.html
 */

const Auth = (function () {
  const TOKEN_KEY   = 'pulsemais_token';
  const USUARIO_KEY = 'pulsemais_usuario';
  const FETCH_TIMEOUT_MS = 15000;

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function getUsuario() {
    try {
      return JSON.parse(localStorage.getItem(USUARIO_KEY) || 'null');
    } catch (_) {
      return null;
    }
  }

  /**
   * Verifica se há um token JWT válido e não expirado.
   * Decodifica o payload sem verificar a assinatura — a verificação
   * criptográfica fica no backend em cada requisição autenticada.
   */
  function isAuthenticated() {
    const token = getToken();
    if (!token) return false;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      // base64url → base64 padrão antes de decodificar
      const b64     = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(b64));
      return typeof payload.exp === 'number' && payload.exp > Math.floor(Date.now() / 1000);
    } catch (_) {
      return false;
    }
  }

  /**
   * Persiste o token JWT e os dados públicos do usuário.
   * Mantém as chaves legadas para compatibilidade com scripts existentes.
   */
  function setSession(token, usuario) {
    localStorage.setItem(TOKEN_KEY,   token);
    localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario));
    localStorage.setItem('nomeUsuario',   usuario.nome);
    localStorage.setItem('perfilUsuario', usuario.perfil);
    localStorage.setItem('idAluno',       String(usuario.id_usuario));
  }

  function clearSession() {
    [TOKEN_KEY, USUARIO_KEY,
     'nomeUsuario', 'perfilUsuario', 'idAluno', 'usuarioId', 'emailUsuario',
    ].forEach(k => localStorage.removeItem(k));
  }

  /**
   * fetch() autenticado centralizado.
   *
   * - Injeta Authorization: Bearer <token> automaticamente.
   * - Cancela a requisição após FETCH_TIMEOUT_MS (padrão: 15s).
   * - Em 401: limpa sessão e redireciona para /index.html.
   * - Em outros erros HTTP: lança Error com a mensagem do servidor.
   * - Em sucesso: retorna o JSON já parseado.
   *
   * @param {string} url
   * @param {RequestInit} [options]
   * @returns {Promise<any>}
   */
  async function apiFetch(url, options = {}) {
    const token      = getToken();
    const controller = new AbortController();
    const timeoutId  = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const headers = Object.assign({}, options.headers || {});
    if (!headers['Content-Type'] && !headers['content-type']) {
      headers['Content-Type'] = 'application/json';
    }
    if (token) {
      headers['Authorization'] = 'Bearer ' + token;
    }

    let res;
    try {
      res = await fetch(url, Object.assign({}, options, {
        headers,
        signal: controller.signal,
      }));
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('A requisição excedeu o tempo limite. Verifique sua conexão.');
      }
      throw new Error('Falha de conexão. Verifique sua rede e tente novamente.');
    } finally {
      clearTimeout(timeoutId);
    }

    if (res.status === 401) {
      clearSession();
      window.location.replace('/index.html');
      return null;
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: 'Erro desconhecido' }));
      throw new Error(body.error || 'Erro ' + res.status);
    }

    return res.json();
  }

  return { getToken, getUsuario, isAuthenticated, setSession, clearSession, fetch: apiFetch };
}());
