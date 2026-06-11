/**
 * mockExAluno.js — Serviço de dados do Portal do Ex-Aluno
 *
 * Integração com o backend Express / Supabase.
 * Endpoints consumidos:
 *  GET /alunos/:id/portal   → dados cadastrais do ex-aluno (RF005)
 *  GET /alunos/:id/historico → histórico profissional pós-formação
 *
 * Dependência: auth.js deve ser carregado antes deste arquivo.
 */

async function getMockExAluno() {
  const usuario = Auth.getUsuario();
  if (!usuario) throw new Error('Usuário não autenticado');

  const id = usuario.id_usuario;

  const [portalRes, historicoRes] = await Promise.all([
    Auth.apiFetch('/alunos/' + id + '/portal'),
    Auth.apiFetch('/alunos/' + id + '/historico'),
  ]);

  if (!portalRes.ok) {
    const err = await portalRes.json().catch(() => ({}));
    throw new Error(err.error || 'Erro ao buscar dados do portal');
  }

  const portal = await portalRes.json();
  const historico = historicoRes.ok ? await historicoRes.json() : [];

  const historicoProfissional = historico.map(function (h) {
    return {
      cargo:   h.cargo,
      empresa: h.empresa,
      inicio:  h.data_inicio,
      fim:     h.data_fim,
      atual:   !h.data_fim,
    };
  });

  // Deriva conquistas a partir do histórico profissional
  const conquistas = historico.map(function (h) {
    return {
      titulo:    [h.cargo, h.empresa].filter(Boolean).join(' — ') || 'Experiência profissional',
      data:      h.data_inicio,
      categoria: 'Conquista Profissional',
      descricao: h.descricao || '',
    };
  });

  return {
    id:                 portal.id_usuario,
    nome:               (portal.usuario && portal.usuario.nome)  || '',
    email:              (portal.usuario && portal.usuario.email) || '',
    cpf:                (portal.usuario && portal.usuario.cpf)   || '',
    telefone:           portal.telefone            || '',
    cidade:             portal.cidade_nascimento   || '',
    estado:             portal.estado_nascimento   || '',
    escolaridade:       portal.escolaridade        || '',
    statusProfissional: portal.status_profissional || '',

    programa:     portal.programa_ingresso || '—',
    turma:        '',
    dataIngresso: portal.data_ingresso     || '',
    statusAluno:  portal.ativo ? 'Em andamento' : 'Concluído',

    conquistas,
    historicoProfissional,
    historicoPrograma: [],
  };
}

function putMockExAluno(dadosAtualizados) {
  // Ex-alunos não possuem endpoint de atualização dedicado ainda
  // (PUT /alunos/:id/portal requer perfil 'aluno')
  return Promise.resolve({ ok: true, status: 200, data: dadosAtualizados });
}

const MOCK_OPORTUNIDADES = [
  {
    id: 1,
    titulo: 'Desenvolvedor Frontend Júnior',
    empresa: 'TechNova',
    tipo: 'Vaga',
    modalidade: 'Híbrido',
    cidade: 'São Paulo',
    prazo: '2026-06-20',
    descricao: 'Vaga para dev front-end com conhecimentos em HTML, CSS e JavaScript. Aberta à rede Pulse Mais.',
    nivel: 'Júnior'
  },
  {
    id: 2,
    titulo: 'Workshop: Carreiras em Dados',
    empresa: 'Pulse Mais',
    tipo: 'Evento',
    modalidade: 'Online',
    cidade: null,
    prazo: '2026-06-15',
    descricao: 'Workshop gratuito sobre carreira em dados e BI para ex-alunos da Pulse Mais.',
    nivel: null
  },
  {
    id: 3,
    titulo: 'Estágio em QA / Testes de Software',
    empresa: 'DataSolutions',
    tipo: 'Estágio',
    modalidade: 'Presencial',
    cidade: 'São Paulo',
    prazo: '2026-06-25',
    descricao: 'Estágio em testes de software com trilha de carreira definida. Benefícios: transporte e VR.',
    nivel: 'Iniciante'
  },
  {
    id: 4,
    titulo: 'Programa de Bolsas EAD — TI',
    empresa: 'Estácio Parceira',
    tipo: 'Bolsa de Estudo',
    modalidade: 'EAD',
    cidade: null,
    prazo: '2026-07-01',
    descricao: 'Bolsas de até 70% para ex-alunos Pulse Mais em cursos de TI, ADS e Análise de Dados.',
    nivel: null
  }
];

function getMockOportunidades() {
  return Promise.resolve([...MOCK_OPORTUNIDADES]);
}
