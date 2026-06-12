document.addEventListener('DOMContentLoaded', function () {

  const campoBusca  = document.getElementById('campoBusca');
  const listaEl     = document.getElementById('listaAlunos');
  const contadorEl  = document.getElementById('contador');
  const estadoVazio = document.getElementById('estadoVazio');
  const msgVazia    = document.getElementById('estadoVazioMensagem');
  const dicaEl      = document.getElementById('dica');

  let alunos = [];
  const idMentor = localStorage.getItem('idUsuario') || null;

  // Dados fictícios para demonstração (usados quando o banco está vazio)
  const MOCK_ALUNOS = [
    { id: 42, nome: 'Luana Santos',      email: 'luana.santos@email.com',      programa: 'Engenharia de Software' },
    { id: 17, nome: 'Pedro Alves',       email: 'pedro.alves@email.com',       programa: 'Engenharia de Software' },
    { id: 8,  nome: 'Maria Fernandes',   email: 'maria.fernandes@email.com',   programa: 'Ciência da Computação' },
  ];

  // =============================================
  // CARREGAR ALUNOS
  // =============================================
  async function carregarAlunos() {
    contadorEl.textContent = 'Carregando alunos...';

    if (!idMentor) {
      contadorEl.textContent = 'Mentor nao identificado. Faca login novamente.';
      listaEl.innerHTML = `
        <tr>
          <td colspan="4" style="text-align:center; padding:40px;">
            <p style="color:var(--color-danger); font-weight:600; margin-bottom:10px;">
              Sessao expirada ou mentor nao identificado.
            </p>
            <button class="btn btn--outline" onclick="logout()" style="margin-top:16px;">
              Fazer login novamente
            </button>
          </td>
        </tr>`;
      return;
    }

    try {
      const endpoint = `/mentores/${idMentor}/mentorandos`;
      const res = await fetch(endpoint);

      if (!res.ok) throw new Error(`Erro ${res.status}`);

      const dados = await res.json();

      alunos = dados.length > 0
        ? dados.map(item => ({
            id:       item.id_usuario,
            nome:     item.nome    || '—',
            email:    item.email   || '—',
            programa: item.programa || item.id_programa || '—',
          }))
        : MOCK_ALUNOS;

      renderizarAlunos(alunos);

    } catch (err) {
      console.error('Erro ao carregar alunos:', err);
      contadorEl.textContent = 'Erro ao carregar alunos.';
      listaEl.innerHTML = `
        <tr>
          <td colspan="4" style="text-align:center; padding:40px;">
            <p style="color:var(--color-danger); font-weight:600; margin-bottom:10px;">
              Não foi possível carregar os alunos.
            </p>
            <p style="font-size:13px; color:var(--color-text-support);">
              Verifique se o servidor backend está rodando.
            </p>
            <button class="btn btn--outline" onclick="location.reload()" style="margin-top:16px;">
              Tentar novamente
            </button>
          </td>
        </tr>`;
    }
  }

  // =============================================
  // RENDERIZAR LINHAS DA TABELA
  // =============================================
  function renderizarAlunos(lista) {
    listaEl.innerHTML = '';

    if (lista.length === 0) {
      estadoVazio.style.display = 'flex';
      msgVazia.textContent = alunos.length === 0
        ? 'Nenhum aluno vinculado ao seu perfil ainda.'
        : 'Nenhum aluno encontrado para a busca realizada.';
      contadorEl.textContent = '0 alunos encontrados';
      if (dicaEl) dicaEl.style.display = 'none';
      return;
    }

    estadoVazio.style.display = 'none';
    contadorEl.textContent = `${lista.length} aluno(s) encontrado(s)`;
    if (dicaEl) dicaEl.style.display = 'block';

    lista.forEach(aluno => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><a href="dadosAluno.html?id=${aluno.id}" class="nome-link">${aluno.nome}</a></td>
        <td>${aluno.email}</td>
        <td>${aluno.programa}</td>
        <td><span class="badge badge--ativo">Ativo</span></td>
      `;
      // Linha inteira clicável
      tr.style.cursor = 'pointer';
      tr.addEventListener('click', (e) => {
        if (e.target.tagName !== 'A') {
          window.location.href = `dadosAluno.html?id=${aluno.id}`;
        }
      });
      listaEl.appendChild(tr);
    });
  }

  // =============================================
  // FILTRO DE BUSCA
  // =============================================
  function filtrarAlunos() {
    const termo = campoBusca.value.toLowerCase().trim();
    if (!termo) {
      renderizarAlunos(alunos);
      return;
    }
    const filtrados = alunos.filter(a =>
      a.nome.toLowerCase().includes(termo) ||
      a.email.toLowerCase().includes(termo) ||
      a.programa.toLowerCase().includes(termo)
    );
    renderizarAlunos(filtrados);
  }

  // =============================================
  // EVENTOS
  // =============================================
  campoBusca.addEventListener('input', filtrarAlunos);

  // =============================================
  // INICIALIZAÇÃO
  // =============================================
  carregarAlunos();

});

// Logout
function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}
