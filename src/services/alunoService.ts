import bcrypt from 'bcryptjs';
import * as repo from '../repositories/alunoRepository';
import { CreateAlunoData, AlunoFiltros, PerfilAluno } from '../repositories/alunoRepository';
import * as usuarioSvc from './usuarioService';
import { BadRequestError, NotFoundError, ConflictError } from '../errors/AppError';

export async function listarAlunos(filtros: AlunoFiltros = {}) {
  // Regra de negócio RF009: sem o parâmetro `ativo`, retornar apenas alunos
  // ativos (default = true). Para ver ex-alunos, o cliente precisa passar
  // explicitamente ativo=false.
  const filtrosNormalizados: AlunoFiltros = {
    ...filtros,
    ativo: filtros.ativo === undefined ? true : filtros.ativo,
  };
  return repo.findAllComUsuario(filtrosNormalizados);
}

export async function buscarAluno(id: number) {
  const aluno = await repo.findById(id);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return aluno;
}

export async function criarAluno(data: CreateAlunoData) {
  // RN01: impede CPF duplicado
  return repo.create(data);
}

export async function atualizarAluno(
  id: number,
  data: Parameters<typeof repo.update>[1],
) {
  const aluno = await repo.update(id, data);
  if (!aluno) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return aluno;
}

// função que inativa um aluno e lança NotFoundError se o aluno não existir
export async function deletarAluno(id: number) {
  const inativado = await repo.inactivate(id);
  if (!inativado) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
}

// Campos do Portal (RF005): dados do `usuario` (nome/email/senha/cpf) e dados
// do `aluno` (telefone, empresa/cargo atuais, área de interesse, disponibilidade
// para mentoria). `data_formatura` é institucional e NÃO é editável aqui (RN09).
export interface UpdatePortalData {
  nome?: string;
  email?: string;
  senha?: string;
  cpf?: string;
  telefone?: string;
  empresa_atual?: string | null;
  cargo_atual?: string | null;
  area_interesse?: string | null;
  disponibilidade_mentoria?: boolean | null;
}

export async function atualizarPortalAluno(id: number, data: UpdatePortalData) {
  // TODO(auth): verificar que o solicitante é o próprio aluno antes de prosseguir

  const { nome, email, cpf, senha } = data;
  const { telefone, empresa_atual, cargo_atual, area_interesse, disponibilidade_mentoria } = data;

  const algumCampoAluno =
    telefone !== undefined ||
    empresa_atual !== undefined ||
    cargo_atual !== undefined ||
    area_interesse !== undefined ||
    disponibilidade_mentoria !== undefined;

  // rejeita requisição sem nenhum campo antes de consultar o banco
  if (
    nome === undefined && email === undefined && cpf === undefined &&
    senha === undefined && !algumCampoAluno
  ) {
    throw new BadRequestError('Nenhum campo para atualizar foi informado');
  }
  if (nome !== undefined && nome === '') throw new BadRequestError('Nome não pode ser vazio');
  if (email !== undefined && email === '') throw new BadRequestError('E-mail não pode ser vazio');
  if (cpf !== undefined && cpf === '') throw new BadRequestError('CPF não pode ser vazio');
  if (senha !== undefined && senha === '') throw new BadRequestError('Senha não pode ser vazia');

  // RF005 / Fluxo Principal 3: o Portal atende alunos ativos E ex-alunos
  // (ativo = false), por isso busca incluindo inativos. 404 só se não existir.
  const aluno = await repo.findByIdIncludeInactive(id);
  if (!aluno) {
    throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  }

  // RN09: verifica unicidade apenas para os campos enviados
  if (cpf !== undefined) {
    const existente = await usuarioSvc.buscarPorCpf(cpf);
    if (existente && existente.id_usuario !== id) {
      throw new ConflictError('CPF já cadastrado no sistema');
    }
  }
  if (email !== undefined) {
    const existente = await usuarioSvc.buscarPorEmail(email);
    if (existente && existente.id_usuario !== id) {
      throw new ConflictError('E-mail já cadastrado no sistema');
    }
  }

  // 1) Dados profissionais/contato (tabela `aluno`)
  if (algumCampoAluno) {
    const alunoPayload: repo.UpdateAlunoPortalData = {};
    if (telefone !== undefined) alunoPayload.telefone = telefone;
    if (empresa_atual !== undefined) alunoPayload.empresa_atual = empresa_atual;
    if (cargo_atual !== undefined) alunoPayload.cargo_atual = cargo_atual;
    if (area_interesse !== undefined) alunoPayload.area_interesse = area_interesse;
    if (disponibilidade_mentoria !== undefined)
      alunoPayload.disponibilidade_mentoria = disponibilidade_mentoria;
    await repo.updateDadosPortal(id, alunoPayload);
  }

  // 2) Dados pessoais (tabela `usuario`) — senha criptografada antes de persistir.
  // Retorna o `usuario` (contrato existente); o front-end recarrega o perfil
  // completo via GET após salvar, refletindo o estado real do banco.
  const usuarioPayload: { nome?: string; email?: string; cpf?: string; senha?: string } = {};
  if (nome !== undefined) usuarioPayload.nome = nome;
  if (email !== undefined) usuarioPayload.email = email;
  if (cpf !== undefined) usuarioPayload.cpf = cpf;
  if (senha !== undefined) usuarioPayload.senha = await bcrypt.hash(senha, 10);

  if (Object.keys(usuarioPayload).length > 0) {
    return usuarioSvc.atualizarDadosPessoais(id, usuarioPayload);
  }
  return usuarioSvc.buscarUsuario(id);
}

// RF004 — Perfil Consolidado (somente-leitura — RN05)
export async function buscarPerfilAluno(id: number): Promise<PerfilAluno> {
  const perfil = await repo.findPerfilById(id);
  if (!perfil) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  return perfil;
}

// RF005 — Portal do Aluno: visualização dos próprios dados cadastrais (RN07, RN09)
// Retorna apenas os dados cadastrais básicos do aluno (sem histórico institucional)
export async function buscarDadosPortal(id: number) {
  // RF005 / Fluxo Principal 3: inclui inativos para atender também o ex-aluno.
  const aluno = await repo.findByIdIncludeInactive(id);
  if (!aluno) {
    throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  }
  // RN09: expõe apenas os dados do próprio aluno — sem senha
  const usuario = await usuarioSvc.buscarUsuario(id);
  if (!usuario) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  const { senha: _omit, ...dadosPublicos } = usuario as any;
  return { ...aluno, usuario: dadosPublicos };
}
