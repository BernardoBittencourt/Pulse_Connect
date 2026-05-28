// TESTE DE INTEGRAÇÃO — requer conexão real com o Supabase.
// Cobre RF004: GET /alunos/:id/perfil — perfil consolidado do aluno.
// Para rodar localmente: configure o .env e execute `npm test`.
import request from 'supertest';
import { app } from '../app';
import { supabase } from '../db/supabaseClient';

jest.setTimeout(30000);

let idUsuario: number;

const usuarioBase = {
  nome: 'Aluno Perfil Teste',
  email: `perfil.teste.${Date.now()}_${Math.floor(Math.random() * 10000)}@email.com`,
  senha: '123456',
  cpf: String(Math.floor(10000000000 + Math.random() * 89999999999)),
};

beforeAll(async () => {
  // Cria usuario
  const resUsuario = await request(app).post('/usuarios').send(usuarioBase);
  expect(resUsuario.status).toBe(201);
  idUsuario = resUsuario.body.id_usuario;

  // Cria aluno vinculado ao usuario
  const resAluno = await request(app).post('/alunos').send({ id_usuario: idUsuario });
  expect(resAluno.status).toBe(201);
});

afterAll(async () => {
  if (idUsuario) {
    await supabase.from('aluno').delete().eq('id_usuario', idUsuario);
    await supabase.from('usuario').delete().eq('id_usuario', idUsuario);
  }
});

describe('GET /alunos/:id/perfil', () => {
  it('retorna perfil consolidado do aluno com status 200', async () => {
    const res = await request(app).get(`/alunos/${idUsuario}/perfil`);
    expect(res.status).toBe(200);

    // Campos obrigatórios da interface PerfilAluno
    expect(res.body).toHaveProperty('usuario');
    expect(res.body).toHaveProperty('programas');
    expect(res.body).toHaveProperty('eventos');
    expect(res.body).toHaveProperty('avaliacoes');
    expect(res.body).toHaveProperty('mentorias');
    expect(res.body).toHaveProperty('historico_profissional');

    // Dados do usuario devem bater com o que foi criado
    expect(res.body.usuario.nome).toBe(usuarioBase.nome);
    expect(res.body.usuario.email).toBe(usuarioBase.email);

    // Listas devem ser arrays (podem estar vazias para aluno recém-criado)
    expect(Array.isArray(res.body.programas)).toBe(true);
    expect(Array.isArray(res.body.eventos)).toBe(true);
    expect(Array.isArray(res.body.avaliacoes)).toBe(true);
    expect(Array.isArray(res.body.mentorias)).toBe(true);
    expect(Array.isArray(res.body.historico_profissional)).toBe(true);
  });

  it('retorna 404 para aluno inexistente', async () => {
    const res = await request(app).get('/alunos/999999/perfil');
    expect(res.status).toBe(404);
  });

  it('retorna 404 para aluno inativo', async () => {
    // Inativa o aluno via DELETE (soft delete)
    const resDelete = await request(app).delete(`/alunos/${idUsuario}`);
    expect(resDelete.status).toBe(204);

    // Perfil de aluno inativo deve retornar 404 (RN05: perfil somente-leitura de ativo)
    const res = await request(app).get(`/alunos/${idUsuario}/perfil`);
    expect(res.status).toBe(404);

    // Reativa o aluno para não interferir nos outros testes
    await supabase.from('aluno').update({ ativo: true }).eq('id_usuario', idUsuario);
  });
});
