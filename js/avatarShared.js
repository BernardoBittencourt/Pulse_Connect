// Foto de perfil compartilhada entre as telas do ex-aluno.
// A foto é salva em localStorage ('fotoUsuario') como data URL e aplicada
// ao avatar da sidebar e à foto do perfil para manter consistência entre páginas.
(function () {
  // Aplica a foto salva a todos os elementos de avatar visíveis na página atual
  function aplicarFoto() {
    var foto = localStorage.getItem('fotoUsuario');
    if (!foto) return;
    var alvos = document.querySelectorAll('.sidebar__avatar, #perfilFoto, #portalFoto');
    alvos.forEach(function (img) { img.src = foto; });
  }

  if (document.readyState !== 'loading') aplicarFoto();
  else document.addEventListener('DOMContentLoaded', aplicarFoto);

  // Exposto globalmente para ser chamado após o upload de uma nova foto
  window.aplicarFotoUsuario = aplicarFoto;
})();
