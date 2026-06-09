// Dados das aulas (futuramente virão da API)
const aulas = [
  { id: 1, nome: 'Aula 01 — Introdução à Tecnologia',  data: '05/02/2025', status: 'presente' },
  { id: 2, nome: 'Aula 02 — Lógica de Programação',    data: '12/02/2025', status: 'presente' },
  { id: 3, nome: 'Aula 03 — HTML e CSS Básico',        data: '19/02/2025', status: 'presente' },
  { id: 4, nome: 'Aula 04 — JavaScript Fundamentos',   data: '26/02/2025', status: 'ausente'  },
  { id: 5, nome: 'Aula 05 — Projeto Prático I',        data: '05/03/2025', status: 'presente' },
  { id: 6, nome: 'Aula 06 — Banco de Dados',           data: '12/03/2025', status: null       },
  { id: 7, nome: 'Aula 07 — APIs e Integração',        data: '19/03/2025', status: null       },
  { id: 8, nome: 'Aula 08 — Projeto Final',            data: '26/03/2025', status: null       },
];

// Referências ao HTML
const listaAulas      = document.getElementById('listaAulas');
const percentualFreq  = document.getElementById('percentualFreq');
const barraFreq       = document.getElementById('barraFreq');
const totalRegistradas = document.getElementById('totalRegistradas');
const totalAulas       = document.getElementById('totalAulas');

// =============================================
// FUNÇÃO: Calcula e atualiza o percentual
// =============================================
function atualizarPercentual() {
  const registradas = aulas.filter(a => a.status !== null).length;
  const presentes   = aulas.filter(a => a.status === 'presente').length;
  const percentual  = registradas > 0
    ? Math.round((presentes / registradas) * 100)
    : 0;

  percentualFreq.textContent    = `${percentual}%`;
  barraFreq.style.width         = `${percentual}%`;
  totalRegistradas.textContent  = registradas;
  totalAulas.textContent        = aulas.length;

  // Muda a cor da barra conforme o percentual
  if (percentual >= 75) {
    barraFreq.style.background = '#25B057';      // Verde
  } else if (percentual >= 50) {
    barraFreq.style.background = '#F59E0B';      // Amarelo
  } else {
    barraFreq.style.background = '#DC2626';      // Vermelho
  }
}

// =============================================
// FUNÇÃO: Renderiza a lista de aulas
// =============================================
function renderizarAulas() {
  listaAulas.innerHTML = '';

  aulas.forEach(function(aula) {
    const item = document.createElement('div');
    item.className = `aula-item ${aula.status ? 'aula-item--' + aula.status : ''}`;
    item.id = `aula-${aula.id}`;

    item.innerHTML = `
      <div class="aula-info">
        <p class="aula-info__nome">${aula.nome}</p>
        <p class="aula-info__data">${aula.data}</p>
      </div>
      <div class="aula-botoes">
        <button
          class="btn-presenca ${aula.status === 'presente' ? 'ativo' : ''}"
          onclick="registrar(${aula.id}, 'presente')"
        >✓ Presente</button>
        <button
          class="btn-ausencia ${aula.status === 'ausente' ? 'ativo' : ''}"
          onclick="registrar(${aula.id}, 'ausente')"
        >✗ Ausente</button>
      </div>
    `;

    listaAulas.appendChild(item);
  });

  atualizarPercentual();
}

// =============================================
// FUNÇÃO: Registra presença ou ausência
// =============================================
function registrar(idAula, novoStatus) {
  // Atualiza o status no array
  const aula = aulas.find(a => a.id === idAula);
  if (!aula) return;

  // Se clicar no mesmo status, desmarca
  aula.status = (aula.status === novoStatus) ? null : novoStatus;

  // Re-renderiza para refletir a mudança
  renderizarAulas();
}

// =============================================
// INICIALIZAÇÃO
// =============================================
document.addEventListener('DOMContentLoaded', function() {

  // Sidebar
  const nome = localStorage.getItem('nomeUsuario') || 'C';
  const avatarLetra = document.getElementById('avatarLetra');
  const nomeCoord   = document.getElementById('nomeCoord');
  if (avatarLetra) avatarLetra.textContent = nome.charAt(0).toUpperCase();
  if (nomeCoord) nomeCoord.textContent = nome;

  // Renderiza a lista
  renderizarAulas();

  // Botão de salvar
  document.getElementById('btnSalvar').addEventListener('click', function() {
    this.textContent = 'Salvando...';
    this.disabled = true;

    setTimeout(() => {
      alert('Frequência salva com sucesso!');
      this.textContent = 'Salvar Frequência';
      this.disabled = false;
    }, 800);
  });

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}