const { pool } = require('../db/pool');

async function findAll() {
    const r = await pool.query('SELECT * FROM evento ORDER BY id_evento');
    return r.rows;
}

async function findById(id) {
    const r = await pool.query('SELECT * FROM evento WHERE id_evento = $1', [id]);
    return r.rows[0] ?? null;
}

async function create(data) {
    const r = await pool.query(
        `INSERT INTO evento (nome, data, local)
        VALUES ($1, $2, $3)
        RETURNING *`,
        [data.nome, data.data, data.local]
    );
    return r.rows[0];
}

async function update(id, data) {
    const fields = Object.keys(data);
    if (fields.length === 0) return findById(id);

    const setClause = fields.map((f, i) => `${f} = $${i + 1}`).join(', ');
    const values = fields.map(f => data[f]);

    const r = await pool.query(
        `UPDATE evento SET ${setClause} WHERE id_evento = $${fields.length + 1} RETURNING *`,
        [...values, id]
    );
    return r.rows[0] ?? null;
}


async function remove(id) {
    const r = await pool.query(
        `DELETE FROM evento WHERE id_evento = $1`, [id]);
        return (r.rowCount ?? 0) > 0;
}

module.exports = { findAll, findById, create, update, remove };