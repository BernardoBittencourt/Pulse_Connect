document.addEventListener('DOMContentLoaded', function () {

  // =============================================
  // SAUDAÇÃO + SIDEBAR
  // =============================================
  const nome = localStorage.getItem('nomeUsuario') || 'Mentor(a)';
  const saudacao = document.getElementById('saudacao');
  if (saudacao) saudacao.textContent = `Olá, ${nome}! Bom te ver por aqui.`;
  const sidebarNome = document.getElementById('sidebarNome');
  if (sidebarNome) sidebarNome.textContent = nome;

  // ID do mentor: preferência ao objeto de sessão JWT, fallback à chave legada
  const sessao = (typeof Auth !== 'undefined') ? Auth.getUsuario() : null;
  const idMentor = sessao
    ? String(sessao.id_usuario)
    : (localStorage.getItem('idUsuario') || null);

  // =============================================
  // CARREGAR MENTORANDOS
  // =============================================
  async function carregarMentorandos() {
    const tbody    = document.getElementById('tabelaMentorandos');
    const kpiAlunos = document.getElementById('kpiAlunos');

    if (!idMentor) {
      if (kpiAlunos) kpiAlunos.textContent = '—';
      if (tbody) tbody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align:center; padding:28px; color:var(--color-text-support); font-size:13px;">
            Sessão inválida. Faça login novamente.
          </td>
        </tr>`;
      return;
    }

    try {
      const res = await fetch(`/mentores/${idMentor}/mentorandos`);
      if (!res.ok) throw new Error(`Erro ${res.status}`);

      const dados = await res.json();

      if (kpiAlunos) kpiAlunos.textContent = dados.length;

      if (dados.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="4" style="text-align:center; padding:28px; color:var(--color-text-support); font-size:13px;">
              Nenhum aluno associado a este mentor ainda.
            </td>
          </tr>`;
        return;
      }

      tbody.innerHTML = dados.map(aluno => {
        const nome  = aluno.nome  || '—';
        const email = aluno.email || '—';
        const prog  = aluno.programa || '—';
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
      if (kpiAlunos) kpiAlunos.textContent = '—';
      if (tbody) tbody.innerHTML = `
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

    if (!idMentor) {
      if (kpiMentorias) kpiMentorias.textContent = '—';
      if (kpiProxima)   kpiProxima.textContent   = '—';
      return;
    }

    try {
      const res = await fetch(`/mentores/${idMentor}/mentorias`);
      if (!res.ok) throw new Error(`Erro ${res.status}`);

      const dados = await res.json();

      const hoje = new Date();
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

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}
