// TESTE DE INTEGRAÇÃO — requer conexão real com o Supabase.
// Cria e destrói registros reais na tabela usuario.
// Para rodar localmente: configure o .env e execute `npm test`.
import request from 'supertest';
import { app } from '../app';
import { supabase } from '../db/supabaseClient';

jest.setTimeout(30000);

const suffix = () => `${Date.now()}_${Math.floor(Math.random() * 10000)}`;

let idUsuario: number;

const usuarioBase = {
  nome: 'Usuario Teste',
  email: `usuario.teste.${suffix()}@email.com`,
  senha: 'senha_teste_123',
  cpf: String(Math.floor(10000000000 + Math.random() * 89999999999)),
};

beforeAll(async () => {
  const res = await request(app).post('/usuarios').send(usuarioBase);
  expect(res.status).toBe(201);
  idUsuario = res.body.id_usuario;
});

afterAll(async () => {
  if (idUsuario) {
    await supabase.from('usuario').delete().eq('id_usuario', idUsuario);
  }
});

describe('GET /usuarios', () => {
  it('retorna lista de usuarios com status 200', async () => {
    const res = await request(app).get('/usuarios');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('GET /usuarios/:id', () => {
  it('retorna o usuario criado com status 200', async () => {
    const res = await request(app).get(`/usuarios/${idUsuario}`);
    expect(res.status).toBe(200);
    expect(res.body.id_usuario).toBe(idUsuario);
    expect(res.body.nome).toBe(usuarioBase.nome);
    expect(res.body.email).toBe(usuarioBase.email);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app).get('/usuarios/999999');
    expect(res.status).toBe(404);
  });
});

describe('POST /usuarios', () => {
  it('retorna 201 e cria usuario com dados validos', async () => {
    const suf = suffix();
    const novo = {
      nome: 'Novo Usuario',
      email: `novo.${suf}@email.com`,
      senha: 'senha_nova',
      cpf: String(Math.floor(10000000000 + Math.random() * 89999999999)),
    };
    const res = await request(app).post('/usuarios').send(novo);
    expect(res.status).toBe(201);
    expect(res.body.id_usuario).toBeDefined();
    // limpeza
    await supabase.from('usuario').delete().eq('id_usuario', res.body.id_usuario);
  });

  it('retorna 409 para CPF duplicado', async () => {
    const res = await request(app).post('/usuarios').send({
      ...usuarioBase,
      email: `outro.${suffix()}@email.com`,
    });
    expect(res.status).toBe(409);
  });

  it('retorna 409 para e-mail duplicado', async () => {
    const res = await request(app).post('/usuarios').send({
      ...usuarioBase,
      cpf: String(Math.floor(10000000000 + Math.random() * 89999999999)),
    });
    expect(res.status).toBe(409);
  });
});

describe('PUT /usuarios/:id', () => {
  it('atualiza o nome do usuario e retorna 200', async () => {
    const res = await request(app)
      .put(`/usuarios/${idUsuario}`)
      .send({ nome: 'Nome Atualizado' });
    expect(res.status).toBe(200);
    expect(res.body.nome).toBe('Nome Atualizado');
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app)
      .put('/usuarios/999999')
      .send({ nome: 'Qualquer' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /usuarios/:id', () => {
  it('deleta o usuario e retorna 204', async () => {
    // cria um usuario extra para deletar
    const suf = suffix();
    const criar = await request(app).post('/usuarios').send({
      nome: 'Para Deletar',
      email: `deletar.${suf}@email.com`,
      senha: 'senha',
      cpf: String(Math.floor(10000000000 + Math.random() * 89999999999)),
    });
    expect(criar.status).toBe(201);
    const idDeletar = criar.body.id_usuario;

    const res = await request(app).delete(`/usuarios/${idDeletar}`);
    expect(res.status).toBe(204);

    const check = await request(app).get(`/usuarios/${idDeletar}`);
    expect(check.status).toBe(404);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app).delete('/usuarios/999999');
    expect(res.status).toBe(404);
  });
});
