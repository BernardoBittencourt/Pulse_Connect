import request from 'supertest';

// Mock do repositório ANTES de importar o app (jest.mock é hoisted).
// Isso evita qualquer chamada real ao Supabase nos testes e nos deixa
// inspecionar exatamente com quais filtros o service chamou o repo.
jest.mock('../repositories/alunoRepository');

import { app } from '../app';
import * as repo from '../repositories/alunoRepository';

const mockedRepo = repo as jest.Mocked<typeof repo>;

describe('GET /alunos — busca e filtros (RF009)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna somente ex-alunos (ativo=false) quando ?ativo=false', async () => {
    const inativos = [
      {
        id_usuario: 1,
        id_mentor: null,
        ativo: false,
        usuario: { nome: 'Ana Silva', email: 'ana@x.com', cpf: '11111111111' },
      },
    ];
    mockedRepo.findAllComUsuario.mockResolvedValue(inativos as any);

    const res = await request(app).get('/alunos?ativo=false');

    expect(res.status).toBe(200);
    // O repo deve ter sido chamado com ativo=false explicitamente
    expect(mockedRepo.findAllComUsuario).toHaveBeenCalledWith(
      expect.objectContaining({ ativo: false }),
    );
    // E o body retorna o que o repo devolveu (todos com ativo=false)
    expect(res.body).toEqual(inativos);
    expect(res.body.every((a: any) => a.ativo === false)).toBe(true);
  });

  it('aplica default ativo=true quando o parâmetro não é informado', async () => {
    mockedRepo.findAllComUsuario.mockResolvedValue([]);

    const res = await request(app).get('/alunos');

    expect(res.status).toBe(200);
    expect(mockedRepo.findAllComUsuario).toHaveBeenCalledWith(
      expect.objectContaining({ ativo: true }),
    );
  });

  it('filtra por nome usando ilike quando ?nome=an é passado', async () => {
    const resultado = [
      {
        id_usuario: 2,
        id_mentor: null,
        ativo: true,
        usuario: { nome: 'Daniela', email: 'dani@x.com', cpf: '22222222222' },
      },
      {
        id_usuario: 3,
        id_mentor: null,
        ativo: false,
        usuario: { nome: 'Anderson', email: 'and@x.com', cpf: '33333333333' },
      },
    ];
    mockedRepo.findAllComUsuario.mockResolvedValue(resultado as any);

    const res = await request(app).get('/alunos?nome=an');

    expect(res.status).toBe(200);
    expect(mockedRepo.findAllComUsuario).toHaveBeenCalledWith(
      expect.objectContaining({ nome: 'an' }),
    );
    // Confirma que tanto ativos quanto ex-alunos podem voltar quando o filtro
    // de status não restringe (o filtro de nome é aplicado pelo repo via ilike).
    expect(res.body).toEqual(resultado);
  });

  it('combina ?ativo=true&cpf=12345678900 e retorna 0 ou 1 resultado', async () => {
    const aluno = {
      id_usuario: 5,
      id_mentor: null,
      ativo: true,
      usuario: { nome: 'Bruno', email: 'bruno@x.com', cpf: '12345678900' },
    };
    mockedRepo.findAllComUsuario.mockResolvedValue([aluno] as any);

    const res = await request(app).get('/alunos?ativo=true&cpf=12345678900');

    expect(res.status).toBe(200);
    expect(mockedRepo.findAllComUsuario).toHaveBeenCalledWith(
      expect.objectContaining({ ativo: true, cpf: '12345678900' }),
    );
    // CPF é UNIQUE no schema, então o resultado tem que ser 0 ou 1.
    expect(res.body.length).toBeLessThanOrEqual(1);
  });

  it('ignora filtros vazios (?nome=&cpf=) e mantém apenas o default', async () => {
    mockedRepo.findAllComUsuario.mockResolvedValue([]);

    await request(app).get('/alunos?nome=&cpf=');

    const chamada = mockedRepo.findAllComUsuario.mock.calls[0][0];
    expect(chamada).toBeDefined();
    expect(chamada).not.toHaveProperty('nome');
    expect(chamada).not.toHaveProperty('cpf');
    expect(chamada).toEqual(expect.objectContaining({ ativo: true }));
  });
});
