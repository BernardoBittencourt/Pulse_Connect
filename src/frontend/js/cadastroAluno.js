document.addEventListener('DOMContentLoaded', function() {

  const fotoCoord = localStorage.getItem('fotoCoord');
  if (fotoCoord) {
    const av = document.querySelector('.sidebar__avatar');
    if (av) av.src = fotoCoord;
  }

  const nomeUsuario = localStorage.getItem('nomeUsuario') || 'C';
  const nomeCoord = document.getElementById('nomeCoord');
  if (nomeCoord) nomeCoord.textContent = nomeUsuario;

  const form              = document.getElementById('formCadastro');
  const btnCadastrar      = document.getElementById('btnCadastrar');
  const inputFoto         = document.getElementById('fotoPerfil');
  const imgPreview        = document.getElementById('imgPreview');
  const placeholderIcon   = document.getElementById('placeholderIcon');
  const modalFeedback     = document.getElementById('modalFeedback');
  const feedbackIconContainer = document.getElementById('feedbackIconContainer');
  const feedbackTitle     = document.getElementById('feedbackTitle');
  const feedbackMessage   = document.getElementById('feedbackMessage');
  const btnFeedbackAction = document.getElementById('btnFeedbackAction');
  const btnRemoverFoto    = document.getElementById('btnRemoverFoto');

  let base64Foto = '';
  let sucessoNoCadastro = false;

  // Comprime a imagem selecionada (máx. 400px, JPEG 85%) e exibe a pré-visualização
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

  // Remove a foto selecionada e restaura o placeholder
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

  // ---- Seção condicional de Mentoria ----
  const selectPrograma   = document.getElementById('programa');
  const secaoMentoria    = document.getElementById('secaoMentoria');
  const selectMentor     = document.getElementById('mentorVinculado');
  let mentoresCarregados = false;

  // Busca os mentores ativos na API e popula o select (apenas uma vez).
  async function carregarMentores() {
    if (mentoresCarregados) return;
    try {
      const response = await fetch('/mentores');
      if (!response.ok) throw new Error('Falha ao carregar mentores');
      const mentores = await response.json();

      mentores.forEach(function(mentor) {
        const option = document.createElement('option');
        option.value = mentor.id_usuario;
        option.textContent = mentor.nome || `Mentor #${mentor.id_usuario}`;
        selectMentor.appendChild(option);
      });
      mentoresCarregados = true;
    } catch (error) {
      console.error('Erro ao carregar mentores:', error);
    }
  }

  // Exibe/oculta a seção de mentor conforme o programa selecionado.
  if (selectPrograma) {
    selectPrograma.addEventListener('change', function() {
      if (this.value === 'Programa de Mentoria') {
        secaoMentoria.style.display = '';
        carregarMentores();
      } else {
        secaoMentoria.style.display = 'none';
        if (selectMentor) selectMentor.value = '';
      }
    });
  }

  // Configura o ícone, as cores e o texto do botão do modal conforme o tipo (sucesso ou erro)
  function mostrarFeedback(tipo, titulo, mensagem) {
    sucessoNoCadastro = (tipo === 'sucesso');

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

  // Valida as datas, monta o payload e envia o cadastro via POST /alunos
  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const formData = new FormData(form);

    const dataIngressoValue   = formData.get('dataIngresso');
    const dataNascimentoValue = formData.get('dataNascimento');
    const hoje = new Date();

    // Validação: data de ingresso não pode ser futura
    if (dataIngressoValue) {
      const dIng = new Date(dataIngressoValue);
      if (dIng > hoje) {
        mostrarFeedback('erro', 'Data de Ingresso Inválida', 'A data de ingresso não pode ser uma data futura. Por favor, corrija o campo.');
        return;
      }
    }

    // Validação: aluno deve ter no mínimo 15 anos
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

    // Desabilita o botão para evitar duplo envio
    btnCadastrar.disabled = true;
    btnCadastrar.textContent = 'Salvando no Banco de Dados...';

    // Constrói o objeto conforme esperado pela API (CreateAlunoData)
    const dadosParaAPI = {
      nome:                 formData.get('nome'),
      email:                formData.get('email'),
      cpf:                  formData.get('cpf'),
      telefone:             formData.get('telefone'),
      data_nascimento:      dataNascimentoValue,
      cidade_nascimento:    formData.get('cidade'),
      estado_nascimento:    formData.get('estado'),
      programa_ingresso:    formData.get('programa'),
      data_ingresso:        dataIngressoValue,
      escolaridade:         formData.get('escolaridade'),
      status_profissional:  formData.get('statusProfissional'),
      observacoes:          formData.get('observacoes'),
      foto_url:             base64Foto,
      id_mentor_vinculado:  formData.get('mentorVinculado') || null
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

      mostrarFeedback('sucesso', 'Cadastro Realizado!', 'O aluno foi cadastrado com sucesso no banco de dados e já está disponível na lista para acompanhamento.');

    } catch (error) {
      console.error('Erro no cadastro:', error);
      mostrarFeedback('erro', 'Falha no Cadastro', `Não foi possível cadastrar o aluno. Motivo: ${error.message}`);
      btnCadastrar.disabled = false;
      btnCadastrar.textContent = 'Cadastrar Aluno';
    }
  });

  // Fecha o modal e redireciona para a lista de alunos em caso de sucesso
  btnFeedbackAction.addEventListener('click', function() {
    modalFeedback.classList.remove('aberto');
    if (sucessoNoCadastro) {
      window.location.href = 'alunos.html';
    }
  });

});

// Remove a sessão do coordenador e redireciona para o login; preserva a foto local
function logout() {
  if (confirm('Deseja realmente sair?')) {
    const foto = localStorage.getItem('fotoCoord');
    localStorage.clear();
    if (foto) localStorage.setItem('fotoCoord', foto);
    window.location.href = '../index.html';
  }
}
