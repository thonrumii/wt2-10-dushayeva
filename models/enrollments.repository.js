const { pool } = require('../lib/db');

function toEnrollment(row) {
    return {
        id: row.id,
        studentId: row.student_id,
        courseId: row.course_id,
        gradePercent: row.grade_percent === null ? null : Number(row.grade_percent),
        status: row.status,
        createdAt: row.created_at.toISOString(),
    };
}
async function findByCourse(courseId, status) {
    const params = [courseId];
    let statusSql = '';
    if (status) {
        params.push(status);
        statusSql = `AND status = $${params.length}`;
    }
    const { rows } = await pool.query(
        `SELECT id, student_id, course_id, grade_percent, status, created_at
        FROM enrollments
        WHERE course_id = $1 ${statusSql}
        ORDER BY created_at, id`, params);
    return rows.map(toEnrollment);
}
async function enroll(studentId, courseId) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const seat = await client.query(
        `UPDATE courses
            SET seats_available = seats_available - 1,
                updated_at = now()
            WHERE id = $1 AND seats_available > 0
            RETURNING id, code, seats_available`,
        [courseId]
        );
        if (seat.rowCount === 0) {
        await client.query('ROLLBACK');
        return { ok: false, reason: 'full' };
        }
        const { rows } = await client.query(
        `INSERT INTO enrollments (student_id, course_id, status)
        VALUES ($1, $2, 'enrolled')
        RETURNING id, student_id, course_id, grade_percent, status, created_at`,
        [studentId, courseId]
        );
        await client.query('COMMIT');
        return { ok: true, record: toEnrollment(rows[0]), seatsLeft: seat.rows[0].seats_available };
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}
module.exports = { findByCourse, enroll};