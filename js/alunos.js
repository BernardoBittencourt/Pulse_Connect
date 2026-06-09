// =============================================
// DADOS DE EXEMPLO (futuramente virão da API)
// =============================================
const alunos = [
  { id: 1, nome: 'Ana Beatriz',    programa: 'Conectadas 2025',  inicial: 'A' },
  { id: 2, nome: 'Carla Souza',    programa: 'Capacitadas 2024', inicial: 'C' },
  { id: 3, nome: 'Fernanda Lima',  programa: 'Conectadas 2025',  inicial: 'F' },
  { id: 4, nome: 'Juliana Ramos',  programa: 'Transformadas',    inicial: 'J' },
  { id: 5, nome: 'Maria Clara',    programa: 'Conectadas 2024',  inicial: 'M' },
  { id: 6, nome: 'Patrícia Alves', programa: 'Capacitadas 2025', inicial: 'P' },
  { id: 7, nome: 'Roberta Nunes',  programa: 'Conectadas 2025',  inicial: 'R' },
  { id: 8, nome: 'Tatiane Melo',   programa: 'Transformadas',    inicial: 'T' },
];

// Pega os elementos do HTML
const listaAlunos  = document.getElementById('listaAlunos');
const campoBusca   = document.getElementById('campoBusca');
const contador     = document.getElementById('contador');
const estadoVazio  = document.getElementById('estadoVazio');
const filterToggle = document.getElementById('filterToggle');
const filterMenu = document.getElementById('filterMenu');
const filterItems = document.querySelectorAll('.filter-dropdown__item');

// Variável para armazenar a categoria selecionada
let categoriaFiltrada = 'todas';

// =============================================
// FUNÇÃO: Renderiza os cards de alunos
// =============================================
function renderizarAlunos(lista) {

  // Limpa o conteúdo atual
  listaAlunos.innerHTML = '';

  // Se a lista estiver vazia, mostra o estado vazio
  if (lista.length === 0) {
    estadoVazio.style.display = 'flex';
    listaAlunos.style.display = 'none';
    contador.textContent = 'Nenhum aluno encontrado';
    return;
  }

  // Esconde o estado vazio e mostra a grade
  estadoVazio.style.display = 'none';
  listaAlunos.style.display = 'grid';

  // Atualiza o contador
  contador.textContent = `Exibindo ${lista.length} aluno(s)`;

  // Cria um card para cada aluno da lista
  lista.forEach(function(aluno) {

    // Cria o elemento <a> (link clicável)
    const card = document.createElement('a');
    card.href = `perfilAluno.html?id=${aluno.id}`;
    card.className = 'aluno-card';

    // Define o conteúdo interno do card (retângulo com ícone SVG, infos abaixo)
    card.innerHTML = `
      <div class="aluno-card__foto">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5zm0 2c-3.866 0-7 3.134-7 7h14c0-3.866-3.134-7-7-7z" />
        </svg>
      </div>
      <div class="aluno-card__info">
        <span class="aluno-card__nome">${aluno.nome}</span>
        <span class="aluno-card__programa">${aluno.programa}</span>
        <span class="badge badge--ativo">Ativo</span>
      </div>
    `;

    // Adiciona o card à grade
    listaAlunos.appendChild(card);
  });
}

// =============================================
// FUNÇÃO: Filtra alunos pelo texto da busca
// =============================================
function filtrarAlunos() {
  // Pega o texto digitado, converte para minúsculas
  const texto = campoBusca.value.toLowerCase().trim();

  // Filtra o array de alunos
  const filtrados = alunos.filter(function(aluno) {
    // Filtro por texto (nome ou programa)
    const correspondeTexto = (
      aluno.nome.toLowerCase().includes(texto) ||
      aluno.programa.toLowerCase().includes(texto)
    );

    // Filtro por categoria
    let correspondeCategoria = true;
    if (categoriaFiltrada !== 'todas') {
      const programaLower = aluno.programa.toLowerCase();
      if (categoriaFiltrada === 'capacitado') {
        correspondeCategoria = programaLower.includes('capacitadas') || programaLower.includes('capacitado');
      } else if (categoriaFiltrada === 'transformado') {
        correspondeCategoria = programaLower.includes('transformadas') || programaLower.includes('transformado');
      } else if (categoriaFiltrada === 'conectado') {
        correspondeCategoria = programaLower.includes('conectadas') || programaLower.includes('conectado');
      }
    }

    return correspondeTexto && correspondeCategoria;
  });

  // Re-renderiza com os resultados filtrados
  renderizarAlunos(filtrados);
}

// =============================================
// INICIALIZAÇÃO
// =============================================
document.addEventListener('DOMContentLoaded', function() {
  // Atualiza o nome na sidebar
  const nome = localStorage.getItem('nomeUsuario') || 'C';
  const avatarLetra = document.getElementById('avatarLetra');
  const nomeCoord   = document.getElementById('nomeCoord');
  if (avatarLetra) avatarLetra.textContent = nome.charAt(0).toUpperCase();
  if (nomeCoord) nomeCoord.textContent = nome;

  // Mostra todos os alunos ao carregar
  renderizarAlunos(alunos);

  // Escuta o campo de busca e filtra conforme o usuário digita
  campoBusca.addEventListener('input', filtrarAlunos);

  // Toggle do menu de filtros
  filterToggle.addEventListener('click', function() {
    filterMenu.classList.toggle('active');
  });

  // Fecha o menu ao clicar fora
  document.addEventListener('click', function(e) {
    if (!filterToggle.contains(e.target) && !filterMenu.contains(e.target)) {
      filterMenu.classList.remove('active');
    }
  });

  // Adiciona event listeners aos itens do dropdown de filtro
  filterItems.forEach(function(item) {
    item.addEventListener('click', function() {
      // Remove a classe 'active' de todos os itens
      filterItems.forEach(i => i.classList.remove('active'));
      
      // Adiciona a classe 'active' ao item clicado
      item.classList.add('active');
      
      // Atualiza a categoria filtrada
      categoriaFiltrada = item.getAttribute('data-category');
      
      // Fecha o menu
      filterMenu.classList.remove('active');
      
      // Re-filtra os alunos
      filtrarAlunos();
    });
  });
});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}