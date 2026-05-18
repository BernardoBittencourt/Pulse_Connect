import { pool } from '../db/pool';
import type { Aluno } from '../models/aluno';

export async function findAll(): Promise<Aluno[]> {
  const r = await pool.query<Aluno>('SELECT * FROM aluno ORDER BY id_aluno');
  return r.rows;
}

export async function findById(id: number): Promise<Aluno | null> {
  const r = await pool.query<Aluno>(
    'SELECT * FROM aluno WHERE id_aluno = $1',
    [id]
  );
  return r.rows[0] ?? null;
}

export async function create(data: Omit<Aluno, 'id_aluno'>): Promise<Aluno> {
  const r = await pool.query<Aluno>(
    `INSERT INTO aluno (id_usuario, data_nascimento, status_emprego, cpf, ativo)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [data.id_usuario, data.data_nascimento, data.status_emprego, data.cpf, data.ativo]
  );
  return r.rows[0];
}

export async function update(id: number, data: Partial<Omit<Aluno, 'id_aluno'>>): Promise<Aluno | null> {
  const fields = Object.keys(data) as (keyof typeof data)[];
  if (fields.length === 0) return findById(id);

  const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
  const values = fields.map(f => data[f]);

  const r = await pool.query<Aluno>(
    `UPDATE aluno SET ${setClause} WHERE id_aluno = $${fields.length + 1} RETURNING *`,
    [...values, id]
  );
  return r.rows[0] ?? null;
}

export async function remove(id: number): Promise<boolean> {
  const r = await pool.query(
    'DELETE FROM aluno WHERE id_aluno = $1',
    [id]
  );
  return (r.rowCount ?? 0) > 0;
}
