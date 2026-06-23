// TESTE DE INTEGRAÇÃO — requer conexão real com o Supabase.
// Cria e destrói registros reais na tabela programa.
// Para rodar localmente: configure o .env e execute `npm test`.
import request from 'supertest';
import { app } from '../app';
import { supabase } from '../db/supabaseClient';

jest.setTimeout(30000);

const suffix = () => `${Date.now()}_${Math.floor(Math.random() * 10000)}`;

let idPrograma: number;

const programaBase = {
  titulo: `Programa Teste ${suffix()}`,
  inicio: '2025-01-01',
  fim: '2025-12-31',
};

beforeAll(async () => {
  const res = await request(app).post('/programas').send(programaBase);
  expect(res.status).toBe(201);
  idPrograma = res.body.id_programa;
});

afterAll(async () => {
  if (idPrograma) {
    await supabase.from('programa').delete().eq('id_programa', idPrograma);
  }
});

describe('GET /programas', () => {
  it('retorna lista de programas com status 200', async () => {
    const res = await request(app).get('/programas');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('GET /programas/:id', () => {
  it('retorna o programa criado com status 200', async () => {
    const res = await request(app).get(`/programas/${idPrograma}`);
    expect(res.status).toBe(200);
    expect(res.body.id_programa).toBe(idPrograma);
    expect(res.body.titulo).toBe(programaBase.titulo);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app).get('/programas/999999');
    expect(res.status).toBe(404);
  });
});

describe('POST /programas', () => {
  it('retorna 201 e cria programa com dados validos', async () => {
    const res = await request(app).post('/programas').send({
      titulo: `Programa Extra ${suffix()}`,
      inicio: '2025-03-01',
      fim: '2025-09-30',
    });
    expect(res.status).toBe(201);
    expect(res.body.id_programa).toBeDefined();
    await supabase.from('programa').delete().eq('id_programa', res.body.id_programa);
  });
});

describe('PUT /programas/:id', () => {
  it('atualiza o titulo do programa e retorna 200', async () => {
    const novoTitulo = `Programa Atualizado ${suffix()}`;
    const res = await request(app)
      .put(`/programas/${idPrograma}`)
      .send({ titulo: novoTitulo });
    expect(res.status).toBe(200);
    expect(res.body.titulo).toBe(novoTitulo);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app)
      .put('/programas/999999')
      .send({ titulo: 'Qualquer' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /programas/:id', () => {
  it('deleta o programa e retorna 204', async () => {
    const criar = await request(app).post('/programas').send({
      titulo: `Para Deletar ${suffix()}`,
      inicio: '2025-01-01',
      fim: '2025-06-30',
    });
    expect(criar.status).toBe(201);
    const idDeletar = criar.body.id_programa;

    const res = await request(app).delete(`/programas/${idDeletar}`);
    expect(res.status).toBe(204);

    const check = await request(app).get(`/programas/${idDeletar}`);
    expect(check.status).toBe(404);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app).delete('/programas/999999');
    expect(res.status).toBe(404);
  });
});
