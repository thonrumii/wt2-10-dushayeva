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

module.exports = { findByCourse };