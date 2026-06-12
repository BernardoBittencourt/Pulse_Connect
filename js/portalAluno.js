/**
 * portalAluno.js — Utilitários compartilhados do Portal do Aluno.
 * Carregado antes dos scripts de cada página do portal.
 *
 * Depende de: auth.js (carregado antes deste arquivo)
 */

// Guard de sessão: exige JWT válido com perfil 'aluno'
(function sessionGuard() {
  if (!Auth.isAuthenticated()) {
    window.location.replace('../index.html');
    return;
  }
  const usuario = Auth.getUsuario();
  if (!usuario || usuario.perfil !== 'aluno') {
    window.location.replace('../index.html');
  }
}());

// Toggle da sidebar mobile e logout declarativo
document.addEventListener('DOMContentLoaded', function () {
  const toggle  = document.querySelector('.menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');

  if (toggle && sidebar && overlay) {
    toggle.addEventListener('click', function () {
      sidebar.classList.toggle('aberta');
      overlay.classList.toggle('ativa');
    });
    overlay.addEventListener('click', function () {
      sidebar.classList.remove('aberta');
      overlay.classList.remove('ativa');
    });
  }

  const btnLogout = document.getElementById('btnLogout');
  if (btnLogout) btnLogout.addEventListener('click', logout);
});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    Auth.clearSession();
    window.location.href = '../index.html';
  }
}

// ── Utilitários de formatação de data ─────────────────────────────────────────

function formatarDataCurta(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function formatarDataMedia(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Escapa caracteres HTML antes de inserir em innerHTML (prevenção de XSS)
function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
