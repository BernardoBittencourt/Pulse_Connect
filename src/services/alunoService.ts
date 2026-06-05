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

// WAD menciona atualização de "endereço e contato", mas a tabela 'usuario' não possui
// essas colunas (apenas id_usuario, nome, email, senha, cpf). Esses campos são ignorados.
export interface UpdatePortalData {
  nome?: string;
  email?: string;
  senha?: string;
  cpf?: string;
}

export async function atualizarPortalAluno(id: number, data: UpdatePortalData) {
  // TODO(auth): verificar que o solicitante é o próprio aluno antes de prosseguir

  const { nome, email, cpf, senha } = data;

  // rejeita requisição sem nenhum campo antes de consultar o banco
  if (nome === undefined && email === undefined && cpf === undefined && senha === undefined) {
    throw new BadRequestError('Nenhum campo para atualizar foi informado');
  }
  if (nome !== undefined && nome === '') throw new BadRequestError('Nome não pode ser vazio');
  if (email !== undefined && email === '') throw new BadRequestError('E-mail não pode ser vazio');
  if (cpf !== undefined && cpf === '') throw new BadRequestError('CPF não pode ser vazio');
  if (senha !== undefined && senha === '') throw new BadRequestError('Senha não pode ser vazia');

  const aluno = await repo.findById(id);
  if (!aluno || !aluno.ativo) {
    throw new NotFoundError(`Aluno com id ${id} não encontrado ou inativo`);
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

  // monta apenas os campos recebidos; senha é criptografada antes de persistir
  const payload: UpdatePortalData = {};
  if (nome !== undefined) payload.nome = nome;
  if (email !== undefined) payload.email = email;
  if (cpf !== undefined) payload.cpf = cpf;
  if (senha !== undefined) payload.senha = await bcrypt.hash(senha, 10);

  return usuarioSvc.atualizarDadosPessoais(id, payload);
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
  const aluno = await repo.findById(id);
  if (!aluno || !aluno.ativo) {
    throw new NotFoundError(`Aluno com id ${id} não encontrado ou inativo`);
  }
  // RN09: expõe apenas os dados do próprio aluno — sem senha
  const usuario = await usuarioSvc.buscarUsuario(id);
  if (!usuario) throw new NotFoundError(`Aluno com id ${id} não encontrado`);
  const { senha: _omit, ...dadosPublicos } = usuario as any;
  return { ...aluno, usuario: dadosPublicos };
}
