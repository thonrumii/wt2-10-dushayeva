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
async function findByCourse(courseId) {
    const { rows } = await pool.query(
        `SELECT id, student_id, course_id, grade_percent, status, created_at
        FROM enrollments WHERE course_id = $1 ORDER BY created_at`, [courseId]);
    return rows.map(toEnrollment);
}

module.exports = { findByCourse };