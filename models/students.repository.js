const { pool } = require('../lib/db');

function toStudent(row) {
    if (!row) return null;
    return {
        id: row.id,
        studentCode: row.student_code,
        fullName: row.full_name,
        createdAt: row.created_at.toISOString(),
    };
}
async function findAll() {
    const { rows } = await pool.query(
        'SELECT id, student_code, full_name, created_at FROM students ORDER BY full_name');
    return rows.map(toStudent);
}
async function findById(id) {
    const { rows } = await pool.query(
        'SELECT id, student_code, full_name, created_at FROM students WHERE id = $1', [id]);
    return toStudent(rows[0]);
}

module.exports = { findAll, findById };