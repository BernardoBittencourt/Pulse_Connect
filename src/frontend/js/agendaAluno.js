document.addEventListener('DOMContentLoaded', function () {

  const hoje = new Date();
  let mesAtual = hoje.getMonth();   // 0-11
  let anoAtual = hoje.getFullYear();

  const MESES_PT = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];

  let mentoriasDoMes = [];

  const sessao = (typeof Auth !== 'undefined') ? Auth.getUsuario() : null;
  const idAluno = sessao ? String(sessao.id_usuario) : null;

  const tituloMesEl    = document.getElementById('tituloMes');
  const calendarioGrid = document.getElementById('calendarioGrid');
  const btnAnterior    = document.getElementById('btnMesAnterior');
  const btnProximo     = document.getElementById('btnProximoMes');

  function renderizarCalendario() {
    tituloMesEl.textContent = `${MESES_PT[mesAtual]} ${anoAtual}`;

    const cabecalhos = calendarioGrid.querySelectorAll('.calendario-dia-semana');
    calendarioGrid.innerHTML = '';
    cabecalhos.forEach(c => calendarioGrid.appendChild(c));

    const primeiroDia = new Date(anoAtual, mesAtual, 1).getDay();
    const totalDias   = new Date(anoAtual, mesAtual + 1, 0).getDate();
    const diasMesAnt  = new Date(anoAtual, mesAtual, 0).getDate();

    let celulas = [];

    for (let i = primeiroDia - 1; i >= 0; i--) {
      celulas.push({ dia: diasMesAnt - i, outroMes: true });
    }

    for (let d = 1; d <= totalDias; d++) {
      celulas.push({ dia: d, outroMes: false });
    }

    const resto = celulas.length % 7;
    if (resto !== 0) {
      for (let d = 1; d <= (7 - resto); d++) {
        celulas.push({ dia: d, outroMes: true });
      }
    }

    const totalLinhas = celulas.length / 7;

    celulas.forEach((celula, idx) => {
      const div = document.createElement('div');
      div.className = 'calendario-celula';

      if (Math.floor(idx / 7) === totalLinhas - 1) {
        div.classList.add('calendario-celula--ultima-linha');
      }

      if (celula.outroMes) {
        div.classList.add('calendario-celula--outro-mes');
      }

      const evento = !celula.outroMes
        ? mentoriasDoMes.find(m => {
            const dataM = new Date(m.data);
            return dataM.getDate() === celula.dia
              && dataM.getMonth() === mesAtual
              && dataM.getFullYear() === anoAtual;
          })
        : null;

      if (evento) {
        div.classList.add('calendario-celula--evento');
        const tema = esc(evento.tema || '');
        div.innerHTML = `
          <span class="calendario-celula__dia">${celula.dia}</span>
          <span class="evento-label">Mentoria</span>
          ${tema ? `<span class="evento-aluno">${tema}</span>` : ''}
        `;
      } else {
        div.innerHTML = `<span class="calendario-celula__dia">${celula.outroMes ? '' : celula.dia}</span>`;
      }

      calendarioGrid.appendChild(div);
    });
  }

  async function buscarMentoriasMes() {
    try {
      if (!idAluno) {
        mentoriasDoMes = [];
        renderizarCalendario();
        return;
      }

      const mesParam  = String(mesAtual + 1).padStart(2, '0');
      const inicioMes = `${anoAtual}-${mesParam}-01`;
      const ultimoDia = new Date(anoAtual, mesAtual + 1, 0).getDate();
      const fimMes    = `${anoAtual}-${mesParam}-${String(ultimoDia).padStart(2, '0')}`;

      const todas = await Auth.fetch(`/mentorias?id_aluno=${idAluno}`);

      mentoriasDoMes = (Array.isArray(todas) ? todas : []).filter(m => {
        if (!m.data) return false;
        const d = m.data.slice(0, 10);
        return d >= inicioMes && d <= fimMes;
      });

    } catch (err) {
      console.error('Erro ao buscar mentorias:', err);
      mentoriasDoMes = [];
    }

    renderizarCalendario();
  }

  btnAnterior.addEventListener('click', () => {
    mesAtual--;
    if (mesAtual < 0) { mesAtual = 11; anoAtual--; }
    buscarMentoriasMes();
  });

  btnProximo.addEventListener('click', () => {
    mesAtual++;
    if (mesAtual > 11) { mesAtual = 0; anoAtual++; }
    buscarMentoriasMes();
  });

  buscarMentoriasMes();

});
