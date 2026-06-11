/**
 * alunoService.js — Serviço de dados do Portal do Aluno
 *
 * Integração com o Supabase via backend Express.
 * Endpoints consumidos:
 *  GET  /alunos/:id/portal  → dados cadastrais editáveis pelo aluno (RF005)
 *  GET  /alunos/:id/perfil  → perfil consolidado: avaliações, eventos, mentorias (RF004)
 *  PUT  /alunos/:id/portal  → atualiza nome e e-mail do aluno (RF005 / RN09)
 *
 * Dependência: auth.js deve ser carregado antes deste arquivo.
 */

/**
 * Busca e mescla os dados do portal e do perfil consolidado do aluno logado.
 *
 * @returns {Promise<Object>} Dados completos do aluno para uso na UI
 */
async function getAluno() {
  const usuario = Auth.getUsuario();
  if (!usuario) throw new Error('Usuário não autenticado');

  const id = usuario.id_usuario;

  const [portalRes, perfilRes] = await Promise.all([
    Auth.apiFetch('/alunos/' + id + '/portal'),
    Auth.apiFetch('/alunos/' + id + '/perfil'),
  ]);

  if (!portalRes.ok) {
    const err = await portalRes.json().catch(() => ({}));
    throw new Error(err.error || 'Erro ao buscar dados do portal');
  }
  if (!perfilRes.ok) {
    const err = await perfilRes.json().catch(() => ({}));
    throw new Error(err.error || 'Erro ao buscar perfil consolidado');
  }

  const portal = await portalRes.json();
  const perfil = await perfilRes.json();

  // Avaliações: nota ≤ 5 → softSkill (escala 1-5); nota > 5 → hardSkill (escala 0-100)
  const avaliacoes = perfil.avaliacoes || [];
  const softSkills = avaliacoes
    .filter(function (a) { return a.nota !== null && a.nota <= 5; })
    .map(function (a) { return { nome: a.indicador, valor: a.nota }; });

  const hardSkills = avaliacoes
    .filter(function (a) { return a.nota !== null && a.nota > 5; })
    .map(function (a) { return { nome: a.indicador, valor: a.nota }; });

  const proximasAtividades = (perfil.eventos || []).map(function (ev) {
    return { nome: ev.nome, data: ev.data, tipo: 'Evento', status: 'pendente' };
  });

  const historicoPrograma = (perfil.programas || []).map(function (p) {
    return { nome: p.nome, periodo: '', status: 'Em andamento' };
  });

  return {
    id:                 portal.id_usuario,
    nome:               (portal.usuario && portal.usuario.nome)  || '',
    email:              (portal.usuario && portal.usuario.email) || '',
    cpf:                (portal.usuario && portal.usuario.cpf)   || '',
    telefone:           portal.telefone           || '',
    cidade:             portal.cidade_nascimento  || '',
    estado:             portal.estado_nascimento  || '',
    endereco:           '',

    programa:           portal.programa_ingresso  || '—',
    turma:              '',
    dataIngresso:       portal.data_ingresso      || '',
    escolaridade:       portal.escolaridade       || '',
    statusProfissional: portal.status_profissional || '',

    frequencia:         0,
    totalAulas:         0,
    aulasPresentes:     0,
    eventos:            (perfil.eventos    || []).length,
    mentorias:          (perfil.mentorias  || []).length,
    etapaPrograma:      portal.ativo ? 'Em andamento' : 'Concluído',

    softSkills,
    hardSkills,
    proximasAtividades,
    historicoPrograma,
  };
}

/**
 * Atualiza os dados permitidos do portal do aluno (nome e e-mail).
 * Retorna os dados salvos sem re-buscar o perfil completo.
 *
 * @param {Object} dadosAtualizados Campos a atualizar (nome, email)
 * @returns {Promise<{ok: boolean, status: number, data?: Object, error?: string}>}
 */
async function updateAluno(dadosAtualizados) {
  const usuario = Auth.getUsuario();
  if (!usuario) throw new Error('Usuário não autenticado');

  const id = usuario.id_usuario;

  const payload = {};
  if (dadosAtualizados.nome)  payload.nome  = dadosAtualizados.nome;
  if (dadosAtualizados.email) payload.email = dadosAtualizados.email;

  const response = await Auth.apiFetch('/alunos/' + id + '/portal', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    return { ok: false, status: response.status, error: err.error || 'Erro ao salvar dados' };
  }

  const dadosSalvos = await response.json();
  // Remove hash de senha antes de expor ao código da página
  if (dadosSalvos && dadosSalvos.senha) delete dadosSalvos.senha;

  return { ok: true, status: 200, data: dadosSalvos };
}
