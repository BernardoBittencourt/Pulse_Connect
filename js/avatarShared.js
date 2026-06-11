/*
 * Foto de perfil compartilhada entre as telas do ex-aluno.
 *
 * A foto é guardada em localStorage ('fotoUsuario') como data URL e aplicada
 * a todos os pontos onde a imagem aparece (avatar da sidebar e foto do perfil),
 * de forma que, ao editar a foto no perfil, ela apareça igual em todas as telas.
 */
(function () {
  function aplicarFoto() {
    var foto = localStorage.getItem('fotoUsuario');
    if (!foto) return;
    var alvos = document.querySelectorAll('.sidebar__avatar, #perfilFoto, #portalFoto');
    alvos.forEach(function (img) { img.src = foto; });
  }

  if (document.readyState !== 'loading') aplicarFoto();
  else document.addEventListener('DOMContentLoaded', aplicarFoto);

  // exposto para uso após o upload de uma nova foto
  window.aplicarFotoUsuario = aplicarFoto;
})();
