import { Readable } from 'stream';
import csvParser from 'csv-parser';
import * as XLSX from 'xlsx';
import * as usuarioSvc from './usuarioService';
import * as alunoRepo from '../repositories/alunoRepository';
import { BadRequestError } from '../errors/AppError';

export interface ConflitoCsvRow {
  linha: number;
  cpf: string;
  motivo: string;
}

export interface ImportacaoResultado {
  importados: number;
  conflitos: ConflitoCsvRow[];
}

interface AlunoRow {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
}

function validarExtensao(mimetype: string, originalname: string): 'csv' | 'xlsx' {
  const nome = originalname.toLowerCase();
  if (nome.endsWith('.csv') || mimetype === 'text/csv') return 'csv';
  if (nome.endsWith('.xlsx') || mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') return 'xlsx';
  throw new BadRequestError('Formato inválido. Envie um arquivo CSV ou XLSX (RN08)');
}

async function parsearCsv(buffer: Buffer): Promise<AlunoRow[]> {
  return new Promise((resolve, reject) => {
    const rows: AlunoRow[] = [];
    const stream = Readable.from(buffer);
    stream
      .pipe(csvParser())
      .on('data', (row: AlunoRow) => rows.push(row))
      .on('end', () => resolve(rows))
      .on('error', reject);
  });
}

function parsearXlsx(buffer: Buffer): AlunoRow[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_json<AlunoRow>(sheet);
}

export async function importarAlunos(
  buffer: Buffer,
  mimetype: string,
  originalname: string
): Promise<ImportacaoResultado> {
  const tipo = validarExtensao(mimetype, originalname);
  const rows = tipo === 'csv' ? await parsearCsv(buffer) : parsearXlsx(buffer);

  const importados: number[] = [];
  const conflitos: ConflitoCsvRow[] = [];

  for (let i = 0; i < rows.length; i++) {
    const { nome, email, senha, cpf } = rows[i];
    const linha = i + 2; // linha 1 = cabeçalho

    try {
      const usuario = await usuarioSvc.criarUsuario({ nome, email, senha, cpf });
      await alunoRepo.createForExistingUser(usuario.id_usuario);
      importados.push(usuario.id_usuario);
    } catch (err: any) {
      conflitos.push({
        linha,
        cpf: cpf ?? '—',
        motivo: err?.message ?? 'Erro desconhecido',
      });
    }
  }

  return { importados: importados.length, conflitos };
}
