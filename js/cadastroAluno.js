document.addEventListener('DOMContentLoaded', function() {

  const fotoCoord = localStorage.getItem('fotoCoord');
  if (fotoCoord) {
    const av = document.querySelector('.sidebar__avatar');
    if (av) av.src = fotoCoord;
  }

  // Atualiza a sidebar
  const nomeUsuario = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nomeUsuario;

  const form = document.getElementById('formCadastro');
  const mensagemFeedback = document.getElementById('mensagemFeedback');
  const btnCadastrar = document.getElementById('btnCadastrar');
  const inputFoto = document.getElementById('fotoPerfil');
  const imgPreview = document.getElementById('imgPreview');
  const placeholderIcon = document.getElementById('placeholderIcon');
  
  const modalFeedback = document.getElementById('modalFeedback');
  const feedbackIconContainer = document.getElementById('feedbackIconContainer');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackMessage = document.getElementById('feedbackMessage');
  const btnFeedbackAction = document.getElementById('btnFeedbackAction');
  const btnRemoverFoto = document.getElementById('btnRemoverFoto');

  let base64Foto = '';
  let sucessoNoCadastro = false;

  // Lógica de preview da foto — com compressão (máx 400px, JPEG 85%)
  inputFoto.addEventListener('change', function() {
    const file = this.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        const MAX = 400;
        const ratio = Math.min(MAX / img.width, MAX / img.height, 1);
        const canvas = document.createElement('canvas');
        canvas.width  = Math.round(img.width  * ratio);
        canvas.height = Math.round(img.height * ratio);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        base64Foto = canvas.toDataURL('image/jpeg', 0.85);

        imgPreview.src = base64Foto;
        imgPreview.style.display = 'block';
        placeholderIcon.style.display = 'none';
        if (btnRemoverFoto) btnRemoverFoto.style.display = '';
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });

  // Botão remover foto
  if (btnRemoverFoto) {
    btnRemoverFoto.addEventListener('click', function() {
      base64Foto = '';
      imgPreview.src = '';
      imgPreview.style.display = 'none';
      placeholderIcon.style.display = '';
      inputFoto.value = '';
      btnRemoverFoto.style.display = 'none';
    });
  }

  function mostrarFeedback(tipo, titulo, mensagem) {
    sucessoNoCadastro = (tipo === 'sucesso');
    
    // Configura ícone e cores
    if (tipo === 'sucesso') {
      feedbackIconContainer.style.background = 'rgba(37, 176, 87, 0.1)';
      feedbackIconContainer.innerHTML = `
        <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="var(--color-accent)" stroke-width="3">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      `;
      btnFeedbackAction.className = 'btn btn--accent';
      btnFeedbackAction.textContent = 'Ir para lista de alunos';
    } else {
      feedbackIconContainer.style.background = 'rgba(220, 38, 38, 0.1)';
      feedbackIconContainer.innerHTML = `
        <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="var(--color-danger)" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      `;
      btnFeedbackAction.className = 'btn btn--danger';
      btnFeedbackAction.textContent = 'Entendido';
    }

    feedbackTitle.textContent = titulo;
    feedbackMessage.textContent = mensagem;
    modalFeedback.classList.add('aberto');
  }

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    // Coleta os dados do formulário
    const formData = new FormData(form);
    
    // VALIDACÕES DE DATA
    const dataIngressoValue = formData.get('dataIngresso');
    const dataNascimentoValue = formData.get('dataNascimento');
    const hoje = new Date();
    
    // 1. Data de Ingresso não pode ser futura
    if (dataIngressoValue) {
      const dIng = new Date(dataIngressoValue);
      if (dIng > hoje) {
        mostrarFeedback('erro', 'Data de Ingresso Inválida', 'A data de ingresso não pode ser uma data futura. Por favor, corrija o campo.');
        return;
      }
    }

    // 2. Data de Nascimento (Mínimo 15 anos)
    if (dataNascimentoValue) {
      const dNasc = new Date(dataNascimentoValue);
      let idade = hoje.getFullYear() - dNasc.getFullYear();
      const m = hoje.getMonth() - dNasc.getMonth();
      if (m < 0 || (m === 0 && hoje.getDate() < dNasc.getDate())) {
        idade--;
      }
      if (idade < 15) {
        mostrarFeedback('erro', 'Idade Mínima Não Atingida', 'O aluno deve ter no mínimo 15 anos de idade para ser cadastrado na plataforma.');
        return;
      }
    }

    // Desabilita o botão para evitar duplo clique
    btnCadastrar.disabled = true;
    btnCadastrar.textContent = 'Salvando no Banco de Dados...';

    // Constrói o objeto conforme esperado pela API (CreateAlunoData)
    const dadosParaAPI = {
      nome: formData.get('nome'),
      email: formData.get('email'),
      cpf: formData.get('cpf'),
      telefone: formData.get('telefone'),
      data_nascimento: dataNascimentoValue,
      cidade_nascimento: formData.get('cidade'),
      estado_nascimento: formData.get('estado'),
      programa_ingresso: formData.get('programa'),
      data_ingresso: dataIngressoValue,
      escolaridade: formData.get('escolaridade'),
      status_profissional: formData.get('statusProfissional'),
      observacoes: formData.get('observacoes'),
      foto_url: base64Foto
    };

    try {
      const response = await fetch('/alunos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosParaAPI)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || result.error || 'Erro desconhecido ao cadastrar');
      }

      // SUCESSO: Abre o modal
      mostrarFeedback('sucesso', 'Cadastro Realizado!', 'O aluno foi cadastrado com sucesso no banco de dados e já está disponível na lista para acompanhamento.');

    } catch (error) {
      console.error('Erro no cadastro:', error);
      mostrarFeedback('erro', 'Falha no Cadastro', `Não foi possível cadastrar o aluno. Motivo: ${error.message}`);
      btnCadastrar.disabled = false;
      btnCadastrar.textContent = 'Cadastrar Aluno';
    }
  });

  // Ação do botão do modal
  btnFeedbackAction.addEventListener('click', function() {
    modalFeedback.classList.remove('aberto');
    if (sucessoNoCadastro) {
      window.location.href = 'alunos.html';
    }
  });

});

function logout() {
  if (confirm('Deseja realmente sair?')) {
    const foto = localStorage.getItem('fotoCoord');
    localStorage.clear();
    if (foto) localStorage.setItem('fotoCoord', foto);
    window.location.href = '../index.html';
  }
}
