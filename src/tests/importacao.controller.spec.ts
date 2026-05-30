import request from 'supertest';
import { app } from '../app';
import path from 'path';
import fs from 'fs';

const randomCpf = String(Math.floor(10000000000 + Math.random() * 89999999999));
const csvValido = `nome,email,senha,cpf
Importado Teste,importado.${Date.now()}@email.com,123456,${randomCpf}`;

const dupTs = Date.now();
const csvDuplicado = `nome,email,senha,cpf
Pedro A,pedro.a.${dupTs}@email.com,123456,11122233344
Pedro B,pedro.b.${dupTs}@email.com,123456,11122233344`;

const csvPath = path.join(__dirname, 'temp_valido.csv');
const csvDupPath = path.join(__dirname, 'temp_dup.csv');
const txtPath = path.join(__dirname, 'temp_invalido.txt');

beforeAll(() => {
  fs.writeFileSync(csvPath, csvValido);
  fs.writeFileSync(csvDupPath, csvDuplicado);
  fs.writeFileSync(txtPath, 'conteudo invalido');
});

afterAll(() => {
  fs.unlinkSync(csvPath);
  fs.unlinkSync(csvDupPath);
  fs.unlinkSync(txtPath);
});

describe('POST /importacao/alunos', () => {
  it('retorna 400 para arquivo .txt (RN08)', async () => {
    const res = await request(app)
      .post('/importacao/alunos')
      .attach('arquivo', txtPath);
    expect(res.status).toBe(400);
  });

  it('retorna 200 para CSV válido sem conflitos', async () => {
    const res = await request(app)
      .post('/importacao/alunos')
      .attach('arquivo', csvPath);
    expect(res.status).toBe(200);
    expect(res.body.importados).toBe(1);
  });

  it('retorna 207 para CSV com CPF duplicado', async () => {
    const res = await request(app)
      .post('/importacao/alunos')
      .attach('arquivo', csvDupPath);
    expect(res.status).toBe(207);
    expect(res.body.conflitos.length).toBeGreaterThan(0);
    expect(res.body.conflitos[0].cpf).toBe('11122233344');
  });
});