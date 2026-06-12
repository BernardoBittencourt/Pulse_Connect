import { Request, Response } from 'express';
import { asyncHandler } from '../helpers/asyncHandler';
import { BadRequestError, NotFoundError } from '../errors/AppError';
import * as svc from '../services/alunoService';
import { AlunoFiltros } from '../repositories/alunoRepository';

export const loginPorEmail = asyncHandler(async (req: Request, res: Response) => {
  const email = (req.query.email as string || '').trim();
  if (!email) throw new BadRequestError('E-mail é obrigatório');
  const aluno = await svc.loginAluno(email);
  if (!aluno) throw new NotFoundError('E-mail não encontrado ou sem acesso de aluno');
  res.json(aluno);
});

export const listar = asyncHandler(async (req: Request, res: Response) => {
  const { nome, cpf, email, ativo } = req.query;

  // Query string sempre chega como string (ou undefined). Montamos o objeto
  // de filtros incluindo apenas o que foi efetivamente passado, para que o
  // service consiga aplicar o default de `ativo` corretamente.
  const filtros: AlunoFiltros = {};
  if (typeof nome === 'string' && nome.length > 0) filtros.nome = nome;
  if (typeof cpf === 'string' && cpf.length > 0) filtros.cpf = cpf;
  if (typeof email === 'string' && email.length > 0) filtros.email = email;
  if (ativo === 'true') filtros.ativo = true;
  else if (ativo === 'false') filtros.ativo = false;
  // Qualquer outro valor de `ativo` (inclusive omissão) deixa o campo
  // indefinido, e o service aplica o default = true.

  const alunos = await svc.listarAlunos(filtros);
  console.log(`[API] Listando ${alunos.length} alunos (Filtros: ${JSON.stringify(filtros)})`);
  res.json(alunos);
});

export const buscar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await svc.buscarAluno(Number(req.params.id));
  res.json(aluno);
});

export const criar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await svc.criarAluno(req.body);
  res.status(201).json(aluno);
});

export const atualizar = asyncHandler(async (req: Request, res: Response) => {
  const aluno = await svc.atualizarAluno(Number(req.params.id), req.body);
  res.json(aluno);
});

export const deletar = asyncHandler(async (req: Request, res: Response) => {
  await svc.deletarAluno(Number(req.params.id));
  res.status(204).send();
});

// RF004 — Perfil Consolidado (somente-leitura — RN05)
export const buscarPerfil = asyncHandler(async (req: Request, res: Response) => {
  const perfil = await svc.buscarPerfilAluno(Number(req.params.id));
  res.json(perfil);
});

export const buscarConquistas = asyncHandler(async (req: Request, res: Response) => {
  const conquistas = await svc.buscarConquistas(Number(req.params.id));
  res.json(conquistas);
});

// RF005 — Portal do Aluno: visualização dos próprios dados cadastrais (RN07, RN09)
export const buscarPortal = asyncHandler(async (req: Request, res: Response) => {
  const dados = await svc.buscarDadosPortal(Number(req.params.id));
  res.json(dados);
});

export const atualizarPortal = asyncHandler(async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (isNaN(id)) throw new BadRequestError('ID inválido');

  // extrai apenas os campos permitidos para evitar sobrescrita de campos não autorizados
  const {
    nome, email, senha, cpf,
    telefone, status_profissional,
    empresa_atual, cargo_atual, area_interesse, disponibilidade_mentoria,
  } = req.body as svc.UpdatePortalData;

  const resultado = await svc.atualizarPortalAluno(id, {
    nome, email, senha, cpf,
    telefone, status_profissional,
    empresa_atual, cargo_atual, area_interesse, disponibilidade_mentoria,
  });

  // remove a senha do retorno — campo sensível nunca é exposto na resposta
  const { senha: _omit, ...dadosPublicos } = resultado as any;
  res.json(dadosPublicos);
});
