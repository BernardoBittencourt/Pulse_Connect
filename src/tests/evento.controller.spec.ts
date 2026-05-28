// TESTE DE INTEGRAÇÃO — requer conexão real com o Supabase.
// Cria e destrói registros reais na tabela evento.
// Para rodar localmente: configure o .env e execute `npm test`.
import request from 'supertest';
import { app } from '../app';
import { supabase } from '../db/supabaseClient';

jest.setTimeout(30000);

const suffix = () => `${Date.now()}_${Math.floor(Math.random() * 10000)}`;

let idEvento: number;

const eventoBase = {
  nome: `Evento Teste ${suffix()}`,
  data: '2025-06-15T14:00:00.000Z',
  local: 'Auditório Principal',
};

beforeAll(async () => {
  const res = await request(app).post('/eventos').send(eventoBase);
  expect(res.status).toBe(201);
  idEvento = res.body.id_evento;
});

afterAll(async () => {
  if (idEvento) {
    await supabase.from('evento').delete().eq('id_evento', idEvento);
  }
});

describe('GET /eventos', () => {
  it('retorna lista de eventos com status 200', async () => {
    const res = await request(app).get('/eventos');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('GET /eventos/:id', () => {
  it('retorna o evento criado com status 200', async () => {
    const res = await request(app).get(`/eventos/${idEvento}`);
    expect(res.status).toBe(200);
    expect(res.body.id_evento).toBe(idEvento);
    expect(res.body.nome).toBe(eventoBase.nome);
    expect(res.body.local).toBe(eventoBase.local);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app).get('/eventos/999999');
    expect(res.status).toBe(404);
  });
});

describe('POST /eventos', () => {
  it('retorna 201 e cria evento com dados validos', async () => {
    const res = await request(app).post('/eventos').send({
      nome: `Evento Extra ${suffix()}`,
      data: '2025-07-20T10:00:00.000Z',
      local: 'Sala de Reuniões',
    });
    expect(res.status).toBe(201);
    expect(res.body.id_evento).toBeDefined();
    await supabase.from('evento').delete().eq('id_evento', res.body.id_evento);
  });
});

describe('PUT /eventos/:id', () => {
  it('atualiza o nome do evento e retorna 200', async () => {
    const novoNome = `Evento Atualizado ${suffix()}`;
    const res = await request(app)
      .put(`/eventos/${idEvento}`)
      .send({ nome: novoNome });
    expect(res.status).toBe(200);
    expect(res.body.nome).toBe(novoNome);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app)
      .put('/eventos/999999')
      .send({ nome: 'Qualquer' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /eventos/:id', () => {
  it('deleta o evento e retorna 204', async () => {
    const criar = await request(app).post('/eventos').send({
      nome: `Para Deletar ${suffix()}`,
      data: '2025-08-01T09:00:00.000Z',
      local: 'Sala B',
    });
    expect(criar.status).toBe(201);
    const idDeletar = criar.body.id_evento;

    const res = await request(app).delete(`/eventos/${idDeletar}`);
    expect(res.status).toBe(204);

    const check = await request(app).get(`/eventos/${idDeletar}`);
    expect(check.status).toBe(404);
  });

  it('retorna 404 para id inexistente', async () => {
    const res = await request(app).delete('/eventos/999999');
    expect(res.status).toBe(404);
  });
});
