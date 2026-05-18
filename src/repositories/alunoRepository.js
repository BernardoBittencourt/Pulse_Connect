const { pool } = require('../db/pool');

async function findAll() {
  const r = await pool.query('SELECT * FROM aluno ORDER BY id_aluno');
  return r.rows;
}

async function findById(id) {
  const r = await pool.query('SELECT * FROM aluno WHERE id_aluno = $1', [id]);
  return r.rows[0] ?? null;
}

async function create(data) {
  const r = await pool.query(
    `INSERT INTO aluno (id_usuario, data_nascimento, status_emprego, cpf, ativo)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [data.id_usuario, data.data_nascimento, data.status_emprego, data.cpf, data.ativo]
  );
  return r.rows[0];
}

async function update(id, data) {
  const fields = Object.keys(data);
  if (fields.length === 0) return findById(id);

  const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
  const values = fields.map(f => data[f]);

  const r = await pool.query(
    `UPDATE aluno SET ${setClause} WHERE id_aluno = $${fields.length + 1} RETURNING *`,
    [...values, id]
  );
  return r.rows[0] ?? null;
}

async function remove(id) {
  const r = await pool.query('DELETE FROM aluno WHERE id_aluno = $1', [id]);
  return (r.rowCount ?? 0) > 0;
}

module.exports = { findAll, findById, create, update, remove };
