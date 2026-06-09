document.addEventListener('DOMContentLoaded', function() {

  // Sidebar
  const nome = localStorage.getItem('nomeUsuario') || 'C';
  const avatarLetra = document.getElementById('avatarLetra');
  const nomeCoord   = document.getElementById('nomeCoord');
  if (avatarLetra) avatarLetra.textContent = nome.charAt(0).toUpperCase();
  if (nomeCoord) nomeCoord.textContent = nome;

  // =============================================
  // GRÁFICO DE PIZZA — Distribuição por programa
  // =============================================
  const ctxPizza = document.getElementById('graficoPizza').getContext('2d');
  new Chart(ctxPizza, {
    type: 'doughnut', // Tipo: rosca (variação do pizza)
    data: {
      labels: ['Conectadas', 'Capacitadas', 'Transformadas'],
      datasets: [{
        data: [45, 30, 25],
        backgroundColor: ['#003870', '#25B057', '#F59E0B'],
        borderWidth: 0,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { family: 'Poppins', size: 13 },
            color: '#1E293B',
          }
        }
      }
    }
  });

  // =============================================
  // GRÁFICO DE BARRAS — Concluintes por trimestre
  // =============================================
  const ctxBarras = document.getElementById('graficoBarras').getContext('2d');
  new Chart(ctxBarras, {
    type: 'bar',
    data: {
      labels: ['T1 2024', 'T2 2024', 'T3 2024', 'T4 2024', 'T1 2025'],
      datasets: [{
        label: 'Concluintes',
        data: [42, 68, 55, 89, 73],
        backgroundColor: '#003870',
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: '#F5F5F5' },
          ticks: { font: { family: 'Poppins' }, color: '#6B7280' },
        },
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Poppins' }, color: '#6B7280' },
        }
      }
    }
  });

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}