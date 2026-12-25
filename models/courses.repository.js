const {pool}=require('../lib/db');
const COLUMNS=`id, code, title, credits, trimester, language, capacity, seats_available, topic, notes, created_at, updated_at`;

function toCourse(row) {
    if (!row) return null;
    return {
        id: row.id,
        code: row.code,
        title: row.title,
        credits: row.credits,
        trimester: row.trimester,
        language: row.language,
        capacity: row.capacity,
        seatsAvailable: row.seats_available,
        topic: row.topic,
        notes: row.notes,
        createdAt: row.created_at.toISOString(),
        updatedAt: row.updated_at.toISOString(),
    };
}
const UPDATABLE = {
    code: 'code',
    title: 'title',
    credits: 'credits',
    trimester: 'trimester',
    language: 'language',
    capacity: 'capacity',
    notes: 'notes',
};
async function findAll() {
    const { rows } = await pool.query(`SELECT ${COLUMNS} FROM courses ORDER BY code`);
    return rows.map(toCourse);
}
async function findById(id) {
    const { rows } = await pool.query(`SELECT ${COLUMNS} FROM courses WHERE id = $1`, [id]);
    return toCourse(rows[0]);
}
async function findByCode(code) {
    const { rows } = await pool.query(`SELECT ${COLUMNS} FROM courses WHERE code = $1`, [code]);
    return toCourse(rows[0]);
}
async function insertIfCodeFree(course) {
    try {
        const { rows } = await pool.query(
        `INSERT INTO courses (id, code, title, credits, trimester, language, capacity, seats_available, notes, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $9)
        RETURNING ${COLUMNS}`,
        [course.id, course.code, course.title, course.credits, course.trimester,
        course.language, course.capacity, course.notes ?? null, course.createdAt]
        );
        return { ok: true, record: toCourse(rows[0]) };
    } catch (err) {
        if (err.code === '23505') return { ok: false, reason: 'duplicateCode' };
        throw err;
    }
}
async function updateIfCodeFree(id, changes) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const current = await client.query('SELECT capacity FROM courses WHERE id = $1 FOR UPDATE', [id]);
        if (current.rowCount === 0) {
            await client.query('ROLLBACK');
            return { ok: false, reason: 'notFound' };
        }
        const sets = [];
        const values = [];
        for (const [key, column] of Object.entries(UPDATABLE)) {
            if (changes[key] !== undefined) {
                values.push(changes[key] ?? null);
                sets.push(`${column} = $${values.length}`);
            }
        }
        if (changes.capacity !== undefined) {
            values.push(changes.capacity - current.rows[0].capacity);
            sets.push(`seats_available = seats_available + $${values.length}`);
        }
        values.push(changes.updatedAt ?? new Date().toISOString());
        sets.push(`updated_at = $${values.length}`);
        values.push(id);
        const { rows } = await client.query(
            `UPDATE courses SET ${sets.join(', ')}
            WHERE id = $${values.length}
            RETURNING ${COLUMNS}`,
            values
        );
        await client.query('COMMIT');
        return { ok: true, record: toCourse(rows[0]) };
    } catch (err) {
        await client.query('ROLLBACK');
        if (err.code === '23505') return { ok: false, reason: 'duplicateCode' };
        throw err;
    } finally {
        client.release();
    }
}
async function remove(id) {
    const { rowCount } = await pool.query('DELETE FROM courses WHERE id = $1', [id]);
    return rowCount > 0;
}

module.exports = {
    findAll,
    findById,
    findByCode,
    insertIfCodeFree,
    updateIfCodeFree,
    remove,
};