document.addEventListener('DOMContentLoaded', function() {

  const form         = document.getElementById('loginForm');
  const mensagemErro = document.getElementById('mensagemErro');
  const btnEntrar    = document.getElementById('btnEntrar');

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    mensagemErro.style.display = 'none';

    if (!email) {
      mensagemErro.style.display = 'block';
      return;
    }

    btnEntrar.textContent = 'Entrando...';
    btnEntrar.disabled = true;

    // 1. Try student / ex-student (DB lookup)
    try {
      const alunoRes = await fetch('/alunos/login?email=' + encodeURIComponent(email));
      if (alunoRes.ok) {
        const aluno = await alunoRes.json();
        localStorage.setItem('nomeUsuario',  aluno.nome);
        localStorage.setItem('perfilUsuario', aluno.ativo ? 'aluno' : 'exaluno');
        localStorage.setItem('idAluno',       String(aluno.id_usuario));
        localStorage.removeItem('usuarioId');
        window.location.href = aluno.ativo ? 'pages/homepageAluno.html' : 'pages/homepageExAluno.html';
        return;
      }
    } catch (_) {}

    // 2. Try coordinator (DB lookup)
    try {
      const coordRes = await fetch('/usuarios/login?email=' + encodeURIComponent(email));
      if (coordRes.ok) {
        const usuario = await coordRes.json();
        localStorage.setItem('usuarioId',    String(usuario.id_usuario));
        localStorage.setItem('nomeUsuario',  usuario.nome);
        localStorage.setItem('emailUsuario', usuario.email);
        localStorage.setItem('perfilUsuario', 'coordenador');
        window.location.href = 'pages/homepage.html';
        return;
      }
    } catch (_) {}

    // 3. Mentor mock (sem endpoint de auth ainda)
    if (email === 'mentor@pulsemais.org.br') {
      localStorage.setItem('nomeUsuario',  'Ana Oliveira');
      localStorage.setItem('perfilUsuario', 'mentor');
      localStorage.setItem('idUsuario',     '1');
      window.location.href = 'pages/homepageMentor.html';
      return;
    }

    mensagemErro.style.display = 'block';
    btnEntrar.textContent = 'Entrar';
    btnEntrar.disabled = false;
  });

});
