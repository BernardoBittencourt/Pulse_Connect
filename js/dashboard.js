document.addEventListener('DOMContentLoaded', function() {

  // Sidebar e Usuário
  const nomeUsuario = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord   = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nomeUsuario;

  // =============================================
  // CARREGAR INDICADORES REAIS
  // =============================================
  async function carregarIndicadores() {
    try {
      const response = await fetch('/dashboard/impacto'); // Endpoint fictício baseado na necessidade
      if (!response.ok) throw new Error('Erro ao carregar indicadores');
      const data = await response.json();
      
      document.getElementById('valConectados').textContent = data.conectados || 0;
      document.getElementById('valCapacitados').textContent = data.capacitados || 0;
      document.getElementById('valTransformados').textContent = data.transformados || 0;
      document.getElementById('valMentores').textContent = data.mentores || 0;

      renderizarPizza(data);
      renderizarBarras(data.historico);
    } catch (error) {
      console.warn('Usando dados estáticos para demonstração devido a erro na API:', error);
      // Dados estáticos de fallback se a API não existir/falhar
      const fallbackData = { conectados: 1247, capacitados: 892, transformados: 534, mentores: 78 };
      renderizarPizza(fallbackData);
      renderizarBarras([185, 215, 320]);
    }
  }

  function renderizarPizza(data) {
    const ctxPizza = document.getElementById('graficoPizza').getContext('2d');
    new Chart(ctxPizza, {
      type: 'pie',
      data: {
        labels: ['Conectados', 'Capacitados', 'Transformados'],
        datasets: [{
          data: [data.conectados, data.capacitados, data.transformados],
          backgroundColor: ['#003870', '#25B057', '#F59E0B'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { family: 'Poppins', size: 12, weight: '500' }, padding: 20 }
          }
        }
      }
    });
  }

  function renderizarBarras(historico) {
    const ctxBarras = document.getElementById('graficoBarras').getContext('2d');
    new Chart(ctxBarras, {
      type: 'bar',
      data: {
        labels: ['Capacitados 2023', 'Capacitados 2024', 'Capacitados 2025'],
        datasets: [{
          label: 'Alunos Concluintes',
          data: historico || [185, 215, 320],
          backgroundColor: '#25B057',
          borderRadius: 4,
          barThickness: 50
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { family: 'Poppins', size: 11 } } },
          x: { grid: { display: false }, ticks: { font: { family: 'Poppins', size: 11 } } }
        }
      }
    });
  }

  carregarIndicadores();

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}
