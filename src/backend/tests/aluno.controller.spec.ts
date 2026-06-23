// TESTE DE INTEGRAÇÃO — requer conexão real com o Supabase.
// Falha em CI/ambientes sem .env porque supabaseClient lança erro ao iniciar
// quando SUPABASE_URL / SUPABASE_KEY não estão definidos.
// Para rodar localmente: configure o .env e execute `npm test`.
import request from 'supertest';
import { app } from '../app';
import { supabase } from '../db/supabaseClient';

jest.setTimeout(30000);

const usuarioBase = {
  nome: 'Teste Aluno',
  email: `aluno.teste.${Date.now()}@email.com`,
  senha: '123456',
  cpf: String(Math.floor(10000000000 + Math.random() * 89999999999)),
};

let idUsuario: number;

beforeAll(async () => {
  const res = await request(app)
    .post('/usuarios')
    .send(usuarioBase);
  idUsuario = res.body.id_usuario;
  await request(app).post('/alunos').send({ id_usuario: idUsuario });
});

afterAll(async () => {
  if (idUsuario) {
    await supabase.from('aluno').delete().eq('id_usuario', idUsuario);
    await supabase.from('usuario').delete().eq('id_usuario', idUsuario);
  }
});

describe('GET /alunos', () => {
  it('retorna somente alunos ativos por padrão', async () => {
    const res = await request(app).get('/alunos');
    expect(res.status).toBe(200);
    expect(res.body.every((a: any) => a.ativo === true)).toBe(true);
  });

  it('retorna somente inativos quando ativo=false', async () => {
    const res = await request(app).get('/alunos?ativo=false');
    expect(res.status).toBe(200);
    expect(res.body.every((a: any) => a.ativo === false)).toBe(true);
  });

  it('filtra por nome parcial', async () => {
    const res = await request(app).get('/alunos?nome=Teste');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });
});

describe('DELETE /alunos/:id', () => {
  it('inativa o aluno (soft delete) e retorna 204', async () => {
    const res = await request(app).delete(`/alunos/${idUsuario}`);
    expect(res.status).toBe(204);

    const check = await request(app).get('/alunos?ativo=false');
    const inativado = check.body.find((a: any) => a.id_usuario === idUsuario);
    expect(inativado).toBeDefined();
    expect(inativado.ativo).toBe(false);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app).delete('/alunos/999999');
    expect(res.status).toBe(404);
  });
});

describe('POST /alunos', () => {
  it('retorna 409 para CPF duplicado', async () => {
    const res = await request(app)
      .post('/usuarios')
      .send({ ...usuarioBase, email: 'outro@email.com' });
    expect(res.status).toBe(409);
  });
});