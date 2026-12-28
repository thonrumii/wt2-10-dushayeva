const {pool}=require('../lib/db');
const COLUMNS=`id, code, title, credits, trimester, language, capacity, seats_available, topic, notes, created_at, updated_at`;
const SORT_COLUMNS={code:'code', title:'title', credits:'credits', trimester:'trimester'};
const UPDATABLE = {
    code: 'code',
    title: 'title',
    credits: 'credits',
    trimester: 'trimester',
    language: 'language',
    capacity: 'capacity',
    notes: 'notes',
    topic:'topic',
};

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
//escapes % and _ so it won't return every row in the search
function escapeLike(text) {
    return text.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}
async function findPage({ q, language, sort, order, page, limit }) {
    const where = [];
    const params = [];
    if (q) {
        params.push(`%${escapeLike(q)}%`);
        const p = `$${params.length}`;
        where.push(`(code ILIKE ${p} OR title ILIKE ${p} OR notes ILIKE ${p})`);
    }
    if (language) {
        params.push(language);
        where.push(`language = $${params.length}`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const column = SORT_COLUMNS[sort] ?? 'code';
    const direction = order === 'desc' ? 'DESC' : 'ASC';
    const count = await pool.query(
        `SELECT COUNT(*)::int AS total FROM courses ${whereSql}`, params);
    const page_ = await pool.query(
        `SELECT ${COLUMNS} FROM courses ${whereSql}
        ORDER BY ${column} ${direction}, id
        LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, limit, (page - 1) * limit]);

    return { rows: page_.rows.map(toCourse), total: count.rows[0].total };
}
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
        `INSERT INTO courses (id, code, title, credits, trimester, language, capacity, seats_available,topic, notes, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $7, $8, $9, $10, $10)
        RETURNING ${COLUMNS}`,
        [course.id, course.code, course.title, course.credits, course.trimester,
        course.language, course.capacity,course.topic ?? null, course.notes ?? null, course.createdAt]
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
async function findWithEnrollments(id) {
    const { rows } = await pool.query(
        `SELECT c.id, c.code, c.title, c.credits, c.trimester, c.language, c.capacity,
                c.seats_available, c.topic, c.notes, c.created_at, c.updated_at,
                e.id AS enrollment_id, e.grade_percent, e.status AS enrollment_status,
                s.id AS student_id, s.full_name, s.student_code
        FROM courses c
        LEFT JOIN enrollments e ON e.course_id = c.id
        LEFT JOIN students s    ON s.id = e.student_id
        WHERE c.id = $1
        ORDER BY s.full_name NULLS LAST, e.id`,
        [id]
    );
    if (rows.length === 0) return null;
    const course = toCourse(rows[0]);
    course.enrollments = rows
        .filter((r) => r.enrollment_id !== null) 
        .map((r) => ({
        id: r.enrollment_id,
        gradePercent: r.grade_percent === null ? null : Number(r.grade_percent),
        status: r.enrollment_status,
        student: {
            id: r.student_id,
            fullName: r.full_name,
            studentCode: r.student_code,
        },
        }));
    return course;
}
async function courseGradesReport({ from, to }) {
    const { rows } = await pool.query(
        `SELECT c.code,
                c.title,
                (COUNT(e.id) FILTER (WHERE e.status <> 'dropped'))::int AS enrolled,
                ROUND(AVG(e.grade_percent) FILTER (WHERE e.status <> 'dropped'), 2) AS avg_grade,
        FROM courses c
        LEFT JOIN enrollments e
                ON e.course_id = c.id
                AND ($1::timestamptz IS NULL OR e.created_at >= $1)
                AND ($2::timestamptz IS NULL OR e.created_at <  $2)
        GROUP BY c.id, c.code, c.title
        ORDER BY c.code`,
        [from ?? null, to ?? null]
    );
    return rows.map((r) => ({
        code: r.code,
        title: r.title,
        enrolled: r.enrolled,
        avgGrade: r.avg_grade === null ? null : Number(r.avg_grade),
    }));
}
module.exports = {
    findPage,
    findAll,
    findById,
    findByCode,
    findWithEnrollments,
    insertIfCodeFree,
    updateIfCodeFree,
    remove,
    courseGradesReport
};