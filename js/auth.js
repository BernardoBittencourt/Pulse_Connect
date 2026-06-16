// Utilitário central de autenticação. Deve ser carregado antes de qualquer outro script.
// Expõe o objeto global `Auth` com métodos para gerenciar a sessão JWT.
// Fluxo: Login → POST /auth/login → JWT (7 dias) → Auth.setSession() → guard por perfil → logout via Auth.clearSession()

const Auth = (function () {
  const TOKEN_KEY   = 'pulsemais_token';
  const USUARIO_KEY = 'pulsemais_usuario';
  const FETCH_TIMEOUT_MS = 15000;

  // Retorna o token JWT armazenado no localStorage
  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  // Retorna o objeto do usuário autenticado parseado do localStorage
  function getUsuario() {
    try {
      return JSON.parse(localStorage.getItem(USUARIO_KEY) || 'null');
    } catch (_) {
      return null;
    }
  }

  // Verifica se há token JWT válido e não expirado decodificando o payload sem verificar assinatura
  // (a verificação criptográfica fica no backend em cada requisição autenticada)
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

  // Persiste o token JWT e os dados do usuário; mantém chaves legadas para compatibilidade
  function setSession(token, usuario) {
    localStorage.setItem(TOKEN_KEY,   token);
    localStorage.setItem(USUARIO_KEY, JSON.stringify(usuario));
    localStorage.setItem('nomeUsuario',   usuario.nome);
    localStorage.setItem('perfilUsuario', usuario.perfil);
    localStorage.setItem('idAluno',       String(usuario.id_usuario));
  }

  // Remove o token, os dados do usuário e todas as chaves legadas do localStorage
  function clearSession() {
    [TOKEN_KEY, USUARIO_KEY,
     'nomeUsuario', 'perfilUsuario', 'idAluno', 'usuarioId', 'emailUsuario',
    ].forEach(k => localStorage.removeItem(k));
  }

  // fetch() autenticado centralizado: injeta Bearer token, aplica timeout de 15s,
  // trata 401 limpando a sessão e redirecionando, e retorna o JSON já parseado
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
