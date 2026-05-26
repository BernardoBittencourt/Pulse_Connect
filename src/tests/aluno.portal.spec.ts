// Impede que supabaseClient lance erro por variáveis de ambiente ausentes em teste
jest.mock('../db/supabaseClient', () => ({ supabase: {} }));
jest.mock('../services/alunoService');

import request from 'supertest';
import { app } from '../app';
import * as alunoSvc from '../services/alunoService';
import { BadRequestError, ConflictError, NotFoundError } from '../errors/AppError';

const svc = jest.mocked(alunoSvc);

const usuarioCompleto = {
  id_usuario: 1,
  nome: 'Novo Nome',
  email: 'novo@email.com',
  senha: 'hash_secreto',
  cpf: '111.222.333-44',
};

describe('PUT /alunos/:id/portal', () => {
  const BASE = '/alunos';

  beforeEach(() => jest.clearAllMocks());

  // ── Sucesso ───────────────────────────────────────────────────────────────

  it('200 — atualiza dados pessoais com sucesso', async () => {
    svc.atualizarPortalAluno.mockResolvedValue(usuarioCompleto);

    const res = await request(app)
      .put(`${BASE}/1/portal`)
      .send({ nome: 'Novo Nome', email: 'novo@email.com' });

    expect(res.status).toBe(200);
    expect(svc.atualizarPortalAluno).toHaveBeenCalledWith(1, {
      nome: 'Novo Nome',
      email: 'novo@email.com',
      senha: undefined,
      cpf: undefined,
    });
  });

  it('200 — senha nunca aparece na resposta', async () => {
    svc.atualizarPortalAluno.mockResolvedValue(usuarioCompleto);

    const res = await request(app)
      .put(`${BASE}/1/portal`)
      .send({ nome: 'Novo Nome' });

    expect(res.status).toBe(200);
    expect(res.body).not.toHaveProperty('senha');
    expect(res.body).toMatchObject({
      id_usuario: 1,
      nome: 'Novo Nome',
      email: 'novo@email.com',
      cpf: '111.222.333-44',
    });
  });

  it('200 — atualização parcial (apenas nome)', async () => {
    svc.atualizarPortalAluno.mockResolvedValue({ ...usuarioCompleto, nome: 'Só Nome' });

    const res = await request(app)
      .put(`${BASE}/1/portal`)
      .send({ nome: 'Só Nome' });

    expect(res.status).toBe(200);
    expect(svc.atualizarPortalAluno).toHaveBeenCalledWith(1, {
      nome: 'Só Nome',
      email: undefined,
      senha: undefined,
      cpf: undefined,
    });
  });

  // ── Conflito 409 ──────────────────────────────────────────────────────────

  it('409 — conflito quando CPF já está em uso por outro usuário', async () => {
    svc.atualizarPortalAluno.mockRejectedValue(
      new ConflictError('CPF já cadastrado no sistema'),
    );

    const res = await request(app)
      .put(`${BASE}/2/portal`)
      .send({ cpf: '000.000.000-00' });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'CPF já cadastrado no sistema' });
  });

  it('409 — conflito quando E-mail já está em uso por outro usuário', async () => {
    svc.atualizarPortalAluno.mockRejectedValue(
      new ConflictError('E-mail já cadastrado no sistema'),
    );

    const res = await request(app)
      .put(`${BASE}/3/portal`)
      .send({ email: 'existente@email.com' });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'E-mail já cadastrado no sistema' });
  });

  // ── Não encontrado 404 ────────────────────────────────────────────────────

  it('404 — aluno não encontrado', async () => {
    svc.atualizarPortalAluno.mockRejectedValue(
      new NotFoundError('Aluno com id 99 não encontrado ou inativo'),
    );

    const res = await request(app)
      .put(`${BASE}/99/portal`)
      .send({ nome: 'Qualquer Nome' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Aluno com id 99 não encontrado ou inativo' });
  });

  it('404 — aluno inativo', async () => {
    svc.atualizarPortalAluno.mockRejectedValue(
      new NotFoundError('Aluno com id 5 não encontrado ou inativo'),
    );

    const res = await request(app)
      .put(`${BASE}/5/portal`)
      .send({ nome: 'Nome Qualquer' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Aluno com id 5 não encontrado ou inativo' });
  });

  // ── Bad Request 400 ───────────────────────────────────────────────────────

  it('400 — ID não numérico na URL', async () => {
    const res = await request(app)
      .put(`${BASE}/abc/portal`)
      .send({ nome: 'Nome' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'ID inválido' });
    expect(svc.atualizarPortalAluno).not.toHaveBeenCalled();
  });

  it('400 — body sem nenhum campo para atualizar', async () => {
    svc.atualizarPortalAluno.mockRejectedValue(
      new BadRequestError('Nenhum campo para atualizar foi informado'),
    );

    const res = await request(app)
      .put(`${BASE}/1/portal`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Nenhum campo para atualizar foi informado' });
  });
});
