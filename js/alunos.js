document.addEventListener('DOMContentLoaded', function() {

  const fotoCoord = localStorage.getItem('fotoCoord');
  if (fotoCoord) {
    const av = document.querySelector('.sidebar__avatar');
    if (av) av.src = fotoCoord;
  }

  const campoBusca   = document.getElementById('campoBusca');
  const filterToggle = document.getElementById('filterToggle');
  const filterMenu   = document.getElementById('filterMenu');
  const listaAlunos  = document.getElementById('listaAlunos');
  const contador     = document.getElementById('contador');
  const filterItems  = document.querySelectorAll('.filter-dropdown__item');

  let alunos = [];
  let categoriaFiltro = 'todas';
  let anoFiltro = 'todos';

  let todosAlunosRaw = [];

  async function carregarAlunos() {
    try {
      contador.textContent = 'Carregando alunos...';
      const response = await fetch('/alunos');
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Erro na resposta da API:', response.status, errorText);
        throw new Error(`Erro ${response.status}: Falha ao buscar alunos no servidor.`);
      }
      
      const data = await response.json();
      console.log('Dados carregados:', data); // Log para debug no console do navegador
      todosAlunosRaw = data;
      
      alunos = data.map(item => {
        const nome = item.usuario ? item.usuario.nome : 'Sem Nome';
        const programa = item.programa_ingresso || 'Não informado';
        const anoIngresso = item.data_ingresso
          ? new Date(item.data_ingresso).getFullYear()
          : null;

        return {
          id: item.id_usuario,
          nome: nome,
          programa: programa,
          inicial: nome.charAt(0).toUpperCase(),
          categoria: programa.toLowerCase(),
          foto: item.usuario ? item.usuario.foto_url : null,
          anoIngresso: anoIngresso,
        };
      });

      popularAnosFiltro();
      filtrarAlunos();
    } catch (error) {
      console.error('Erro detalhado:', error);
      contador.textContent = 'Erro ao carregar alunos.';
      listaAlunos.innerHTML = `
        <div style="grid-column: 1/-1; text-align:center; padding: 40px;">
          <p style="color: var(--color-danger); font-weight: 600; margin-bottom: 12px;">Não foi possível carregar a lista de alunos.</p>
          <p style="font-size: 13px; color: var(--color-text-support);">Certifique-se de que o servidor backend está rodando e conectado ao banco de dados.</p>
          <button class="btn btn--outline" onclick="location.reload()" style="margin-top: 20px;">Tentar novamente</button>
        </div>
      `;
    }
  }

  function renderizarAlunos(lista) {
    listaAlunos.innerHTML = '';
    const estadoVazio = document.getElementById('estadoVazio');
    const msgVazia   = document.getElementById('estadoVazioMensagem');
    const btnVazio   = document.getElementById('btnEstadoVazio');

    // Caso 1: Banco de dados totalmente vazio
    if (todosAlunosRaw.length === 0) {
      estadoVazio.style.display = 'flex';
      msgVazia.textContent = 'Não há alunos a ser carregados ainda. Que tal cadastrar o primeiro e começar a gerenciar sua turma?';
      btnVazio.style.display = 'inline-flex';
      contador.textContent = '0 alunos no sistema';
      return;
    }

    // Caso 2: Existem alunos, mas o filtro atual não retornou nada
    if (lista.length === 0) {
      estadoVazio.style.display = 'flex';
      msgVazia.textContent = 'Nenhum aluno encontrado para os critérios de busca selecionados.';
      btnVazio.style.display = 'none';
      contador.textContent = '0 alunos encontrados';
      return;
    }

    // Caso 3: Existem alunos a serem exibidos
    estadoVazio.style.display = 'none';
    contador.textContent = `${lista.length} aluno(s) encontrado(s)`;

    lista.forEach(aluno => {
      const card = document.createElement('a');
      card.href = `perfilAluno.html?id=${aluno.id}`;
      card.className = 'aluno-card';
      
      const conteudoFoto = aluno.foto
        ? `<img src="${aluno.foto}" alt="Avatar de ${aluno.nome}" style="position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;">`
        : `<svg width="64" height="64" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style="color: var(--color-accent); opacity: 0.8;">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>`;

      card.innerHTML = `
        <div class="aluno-card__foto">
          ${conteudoFoto}
        </div>
        <div class="aluno-card__info">
          <h3 class="aluno-card__nome">${aluno.nome}</h3>
          <p class="aluno-card__programa">${aluno.programa}</p>
        </div>
      `;
      listaAlunos.appendChild(card);
    });
  }

  function popularAnosFiltro() {
    const anos = [...new Set(alunos.map(a => a.anoIngresso).filter(Boolean))].sort((a, b) => b - a);
    const container = document.getElementById('anoFiltroContainer');
    if (!container) return;

    container.innerHTML = '';

    const criarBtn = (valor, texto, ativo) => {
      const btn = document.createElement('button');
      btn.className = 'filter-dropdown__item' + (ativo ? ' active' : '');
      btn.dataset.ano = valor;
      btn.innerHTML = `<svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>${texto}`;
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-ano]').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        anoFiltro = this.dataset.ano;
        filtrarAlunos();
      });
      return btn;
    };

    container.appendChild(criarBtn('todos', 'Todos os anos', true));
    anos.forEach(ano => container.appendChild(criarBtn(String(ano), String(ano), false)));
  }

  function filtrarAlunos() {
    const termo = campoBusca.value.toLowerCase();

    const filtrados = alunos.filter(aluno => {
      const matchTermo = aluno.nome.toLowerCase().includes(termo) ||
                         aluno.programa.toLowerCase().includes(termo);

      let matchCategoria = true;
      if (categoriaFiltro !== 'todas') {
        matchCategoria = aluno.categoria.includes(categoriaFiltro);
      }

      let matchAno = true;
      if (anoFiltro !== 'todos') {
        matchAno = aluno.anoIngresso === Number(anoFiltro);
      }

      return matchTermo && matchCategoria && matchAno;
    });

    renderizarAlunos(filtrados);
  }

  // Eventos
  campoBusca.addEventListener('input', filtrarAlunos);

  filterToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    filterMenu.classList.toggle('active');
  });

  document.addEventListener('click', () => filterMenu.classList.remove('active'));

  filterItems.forEach(item => {
    item.addEventListener('click', function() {
      filterItems.forEach(i => i.classList.remove('active'));
      this.classList.add('active');
      categoriaFiltro = this.dataset.category;
      filtrarAlunos();
    });
  });

  // Inicialização
  carregarAlunos();

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    const foto = localStorage.getItem('fotoCoord');
    localStorage.clear();
    if (foto) localStorage.setItem('fotoCoord', foto);
    window.location.href = '../index.html';
  }
}
