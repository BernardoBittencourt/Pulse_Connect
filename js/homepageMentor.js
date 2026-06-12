document.addEventListener('DOMContentLoaded', function () {

  // =============================================
  // SAUDAÇÃO
  // =============================================
  const nome = localStorage.getItem('nomeUsuario') || 'Mentor(a)';
  const saudacao = document.getElementById('saudacao');
  if (saudacao) saudacao.textContent = `Olá, ${nome}! Bom te ver por aqui.`;

  const idMentor = localStorage.getItem('idUsuario') || null;

  // Dados fictícios para demonstração (usados quando o banco está vazio)
  const MOCK_MENTORANDOS = [
    { id_usuario: 42, nome: 'Luana Santos',    email: 'luana.santos@email.com',    id_programa: 'Engenharia de Software' },
    { id_usuario: 17, nome: 'Pedro Alves',     email: 'pedro.alves@email.com',     id_programa: 'Engenharia de Software' },
    { id_usuario: 8,  nome: 'Maria Fernandes', email: 'maria.fernandes@email.com', id_programa: 'Ciência da Computação' },
  ];

  const MOCK_MENTORIAS = [
    { id_mentoria: 901, data: '2026-05-15T10:00:00', tema: 'Orientação de carreira',   nome_aluno: 'Luana Santos' },
    { id_mentoria: 902, data: '2026-05-28T14:00:00', tema: 'Revisão de projeto',       nome_aluno: 'Pedro Alves' },
    { id_mentoria: 903, data: '2026-06-20T09:00:00', tema: 'Preparação para estágio',  nome_aluno: 'Maria Fernandes' },
  ];

  // =============================================
  // CARREGAR MENTORANDOS
  // =============================================
  async function carregarMentorandos() {
    const tbody = document.getElementById('tabelaMentorandos');
    const kpiAlunos = document.getElementById('kpiAlunos');

    try {
      const endpoint = idMentor ? `/mentores/${idMentor}/mentorandos` : '/mentores/mentorandos';
      const res = await fetch(endpoint);

      if (!res.ok) throw new Error(`Erro ${res.status}`);

      let dados = await res.json();
      if (dados.length === 0) dados = MOCK_MENTORANDOS;

      if (kpiAlunos) kpiAlunos.textContent = dados.length;

      tbody.innerHTML = dados.map(aluno => {
        const nome  = aluno.nome || '—';
        const email = aluno.email || '—';
        const prog  = aluno.programa || aluno.id_programa || '—';
        const id    = aluno.id_usuario;
        return `
          <tr>
            <td><a href="dadosAluno.html?id=${id}" class="nome-link">${nome}</a></td>
            <td>${email}</td>
            <td>${prog}</td>
            <td><span class="badge badge--ativo">Ativo</span></td>
          </tr>`;
      }).join('');

    } catch (err) {
      console.error('Erro ao carregar mentorandos:', err);
      // Dados de exemplo para visualização sem backend
      if (kpiAlunos) kpiAlunos.textContent = '—';
      tbody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align:center; padding:28px; color:var(--color-text-support); font-size:13px;">
            Não foi possível carregar os alunos. Verifique se o servidor está rodando.
          </td>
        </tr>`;
    }
  }

  // =============================================
  // CARREGAR MENTORIAS (KPIs: realizadas + próxima)
  // =============================================
  async function carregarMentorias() {
    const kpiMentorias = document.getElementById('kpiMentorias');
    const kpiProxima   = document.getElementById('kpiProxima');

    try {
      const endpoint = idMentor ? `/mentores/${idMentor}/mentorias` : '/mentorias';
      const res = await fetch(endpoint);

      if (!res.ok) throw new Error(`Erro ${res.status}`);

      let dados = await res.json();
      if (dados.length === 0) dados = MOCK_MENTORIAS;
      const hoje  = new Date();
      hoje.setHours(0, 0, 0, 0);

      const realizadas = dados.filter(m => new Date(m.data) <= hoje);
      const futuras    = dados
        .filter(m => new Date(m.data) > hoje)
        .sort((a, b) => new Date(a.data) - new Date(b.data));

      if (kpiMentorias) kpiMentorias.textContent = realizadas.length;

      if (kpiProxima) {
        if (futuras.length > 0) {
          const proxData = new Date(futuras[0].data);
          kpiProxima.textContent = proxData.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        } else {
          kpiProxima.textContent = 'Sem agenda';
        }
      }

    } catch (err) {
      console.error('Erro ao carregar mentorias:', err);
      if (kpiMentorias) kpiMentorias.textContent = '—';
      if (kpiProxima)   kpiProxima.textContent   = '—';
    }
  }

  // =============================================
  // INICIALIZAÇÃO
  // =============================================
  carregarMentorandos();
  carregarMentorias();

});

// Logout
function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}
