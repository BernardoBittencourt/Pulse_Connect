const { pool } = require('../db/pool');

async function findAll() {
  const r = await pool.query('SELECT * FROM mentoria ORDER BY id_mentoria');
  return r.rows;
}

async function findById(id) {
  const r = await pool.query('SELECT * FROM mentoria WHERE id_mentoria = $1', [id]);
  return r.rows[0] ?? null;
}

async function create(data) {
  const r = await pool.query(
    `INSERT INTO mentoria (id_mentor, formato, tema, data, observacoes_privadas)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [data.id_mentor, data.formato, data.tema, data.data, data.observacoes_privadas]
  );
  return r.rows[0];
}

async function update(id, data) {
  const fields = Object.keys(data);
  if (fields.length === 0) return findById(id);

  const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
  const values = fields.map(f => data[f]);

  const r = await pool.query(
    `UPDATE mentoria SET ${setClause} WHERE id_mentoria = $${fields.length + 1} RETURNING *`,
    [...values, id]
  );
  return r.rows[0] ?? null;
}

async function remove(id) {
  const r = await pool.query('DELETE FROM mentoria WHERE id_mentoria = $1', [id]);
  return (r.rowCount ?? 0) > 0;
}

module.exports = { findAll, findById, create, update, remove };
