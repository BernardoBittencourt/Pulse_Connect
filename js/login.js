document.addEventListener('DOMContentLoaded', function() {

  const form = document.getElementById('loginForm');
  const mensagemErro = document.getElementById('mensagemErro');
  const btnEntrar = document.getElementById('btnEntrar');
  const lembrarCheckbox = document.getElementById('lembrarNome');
  const emailInput = document.getElementById('email');

  const emailSalvo = localStorage.getItem('savedEmail');
  if (emailSalvo && emailInput && lembrarCheckbox) {
    emailInput.value = emailSalvo;
    lembrarCheckbox.checked = true;
  }

  /*
   * MOCKS de credenciais para demonstração dos três fluxos.
   * Substituir por chamada real à API de autenticação quando disponível.
   *
   * Fluxo 1 — Coordenador:  qualquer email que não seja aluno/exaluno + senha ≥ 6 chars
   * Fluxo 2 — Aluno Ativo:  aluno@pulsemais.org.br  (senha qualquer ≥ 6)
   * Fluxo 3 — Ex-Aluno:     exaluno@pulsemais.org.br (senha qualquer ≥ 6)
   */
  const MOCK_USUARIOS = [
    {
      email: 'aluno@pulsemais.org.br',
      perfil: 'aluno',
      nome: 'Luana Santos',
      idAluno: '42',
      destino: 'pages/homepageAluno.html'
    },
    {
      email: 'exaluno@pulsemais.org.br',
      perfil: 'exaluno',
      nome: 'Pedro Alves',
      idAluno: '17',
      destino: 'pages/homepageExAluno.html'
    }
  ];

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const senha = document.getElementById('senha').value;

    btnEntrar.textContent = 'Entrando...';
    btnEntrar.disabled = true;

    setTimeout(function() {

      if (!email || senha.length < 6) {
        mensagemErro.style.display = 'block';
        btnEntrar.textContent = 'Entrar';
        btnEntrar.disabled = false;
        return;
      }

      // Persiste ou remove o e-mail salvo conforme a preferência da checkbox
      if (lembrarCheckbox && lembrarCheckbox.checked) {
        localStorage.setItem('savedEmail', email);
      } else {
        localStorage.removeItem('savedEmail');
      }

      const usuarioMock = MOCK_USUARIOS.find(u => u.email === email);

      if (usuarioMock) {
        // Limpa sessão anterior para evitar conflito de perfil
        localStorage.clear();
        localStorage.setItem('nomeUsuario', usuarioMock.nome);
        localStorage.setItem('perfilUsuario', usuarioMock.perfil);
        localStorage.setItem('idAluno', usuarioMock.idAluno);
        window.location.href = usuarioMock.destino;
      } else {
        // Limpa sessão anterior para evitar conflito de perfil
        localStorage.clear();
        localStorage.setItem('nomeUsuario', 'Carlos');
        localStorage.setItem('perfilUsuario', 'coordenador');
        window.location.href = 'pages/homepage.html';
      }

    }, 800);
  });

});
