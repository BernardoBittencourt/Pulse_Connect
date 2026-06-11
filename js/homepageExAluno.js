document.addEventListener('DOMContentLoaded', function () {

  // Redireciona para o login se não autenticado ou perfil divergente
  if (!Auth.requireAuth('exaluno')) return;

  const usuario = Auth.getUsuario();
  const primeiroNome = usuario.nome.split(' ')[0];

  const elNome = document.getElementById('saudacaoNome');
  if (elNome) elNome.textContent = primeiroNome + '!';

  getMockExAluno()
    .then(function (exAluno) {
      const badge = document.getElementById('badgePrograma');
      if (badge) {
        badge.textContent = exAluno.programa + ' ' + exAluno.turma.replace('Turma ', '');
      }
      renderConquistas(exAluno.conquistas.slice(0, 3));
    })
    .catch(function (err) {
      console.error('[homepageExAluno] Erro ao carregar dados:', err);
    });

  function renderConquistas(conquistas) {
    const lista = document.getElementById('listaConquistas');
    if (!lista) return;

    const ICONE_CAT = {
      'Certificado':            'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z',
      'Conquista Profissional': 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
      'Evento':                 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
      'Premiação':              'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
    };

    lista.innerHTML = conquistas.map(function (c) {
      const icone   = ICONE_CAT[c.categoria] || ICONE_CAT['Evento'];
      const dataFmt = formatarData(c.data);
      return (
        '<div class="atividade-item">' +
          '<div class="atividade-item__icone" style="background:rgba(37,176,87,0.1);color:var(--color-accent);">' +
            '<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">' +
              '<path stroke-linecap="round" stroke-linejoin="round" d="' + icone + '" />' +
            '</svg>' +
          '</div>' +
          '<div class="atividade-item__info">' +
            '<p class="atividade-item__nome">'  + c.titulo    + '</p>' +
            '<p class="atividade-item__meta">'  + c.categoria + ' &bull; ' + dataFmt + '</p>' +
          '</div>' +
          '<span class="badge badge--ativo">Conquistado</span>' +
        '</div>'
      );
    }).join('');
  }

  function formatarData(isoDate) {
    if (!isoDate) return '';
    const d = new Date(isoDate + 'T00:00:00');
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

});

function logout() {
  Auth.logout();
}
