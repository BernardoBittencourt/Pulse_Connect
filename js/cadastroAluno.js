document.addEventListener('DOMContentLoaded', function() {

  // Atualiza a sidebar
  const nome = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nome;

  // Máscara de CPF (formata conforme o usuário digita)
  const campoCPF = document.getElementById('cpf');
  if (campoCPF) {
    campoCPF.addEventListener('input', function() {
      let val = this.value.replace(/\D/g, ''); // remove não-dígitos
      val = val.replace(/(\d{3})(\d)/, '$1.$2');
      val = val.replace(/(\d{3})(\d)/, '$1.$2');
      val = val.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      this.value = val;
    });
  }

  // Máscara de Telefone
  const campoTel = document.getElementById('telefone');
  if (campoTel) {
    campoTel.addEventListener('input', function() {
      let val = this.value.replace(/\D/g, '');
      val = val.replace(/(\d{2})(\d)/, '($1) $2');
      val = val.replace(/(\d{5})(\d)/, '$1-$2');
      this.value = val;
    });
  }

  // Envio do formulário
  const form = document.getElementById('formCadastro');
  const mensagemSucesso = document.getElementById('mensagemSucesso');
  const btnCadastrar = document.getElementById('btnCadastrar');

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    // Desabilita o botão para evitar duplo clique
    btnCadastrar.disabled = true;
    btnCadastrar.textContent = 'Salvando...';

    // Simula o envio para o backend
    setTimeout(function() {
      // Mostra mensagem de sucesso
      mensagemSucesso.style.display = 'block';

      // Após 2 segundos, volta para a lista de alunos
      setTimeout(function() {
        window.location.href = 'alunos.html';
      }, 2000);

    }, 1000);
  });

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    localStorage.clear();
    window.location.href = '../index.html';
  }
}