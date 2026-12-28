const {randomUUID}=require('node:crypto');
const repo=require('../models/courses.repository.js');
const enrollments=require('../models/enrollments.repository.js');
const students = require('../models/students.repository');
const books = require('./openlibrary.client');
const LANGUAGES = ['en', 'ru', 'kz'];
const SORT_FIELDS = ['code', 'title', 'credits', 'trimester'];
const ORDERS = ['asc', 'desc'];
const ENROLLMENT_STATUSES = ['enrolled', 'completed', 'dropped'];
const FIELDS = ['code', 'title', 'credits', 'trimester', 'language', 'capacity', 'notes', 'topic'];
const NUMERIC_FIELDS = ['credits', 'trimester', 'capacity'];
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const MAX_QUERY_LENGTH = 100;

function fail(type, message, details){
    const err = new Error(message);
    err.type=type;
    if(details) err.details=details;
    return err;
}

function pickAllowed(input){
    const data={};
    for(const key of FIELDS){
        if(input[key]==undefined) continue;
        let value=input[key];
        if(NUMERIC_FIELDS.includes(key)) value=Number(value);
        if(key==='code'&&typeof value==='string') value=value.trim().toUpperCase();
        if(['title','notes','topic'].includes(key)&&typeof value==='string')value=value.trim();
        data[key]=value;
    }
    return data;
}

function failureFor(reason) {
    if (reason === 'notFound') return fail('notFound', 'Course not found.');
    if (reason === 'duplicateCode') return fail('conflict', 'A course with this code already exists.');
    throw new Error(`Unexpected repository reason: ${reason}`);
}
function readInteger(raw,name,min,max,problems,fallback){
    if(raw==undefined||raw=='') return fallback;
    if(typeof raw!=='string'|| !/^\d+$/.test(raw)){
        problems[name]=`${name} must be a whole number.`;
        return fallback;
    }
    const value=Number(raw);
    if(value<min||value>max){
        problems[name]=`${name} is out of range: ${min} to ${max}.`;
        return fallback;
    }
    return value;
}
async function list(query = {}) {
    const q = query.q ?? '';
    const language = query.language ?? '';
    const sort = query.sort || 'code';
    const order = query.order || 'asc';
    const problems = {};
    if (typeof q !== 'string'||q.length>MAX_QUERY_LENGTH) problems.q = `q must be a single value of at most ${MAX_QUERY_LENGTH} characters.`;
    if (language !== '' && !LANGUAGES.includes(language)) {
        problems.language = `language must be one of: ${LANGUAGES.join(', ')}.`;
    }
    if (!SORT_FIELDS.includes(sort)) {
        problems.sort = `sort must be one of: ${SORT_FIELDS.join(', ')}.`;
    }
    if (!ORDERS.includes(order)) {
        problems.order = 'order must be asc or desc.';
    }
    const page=readInteger(query.page,'page',1,1000000, problems,1);
    const limit=readInteger(query.limit, 'limit', 1, MAX_LIMIT,problems,DEFAULT_LIMIT);
    if (Object.keys(problems).length > 0) {
        throw fail('validation', 'Invalid query.', problems);
    }
    const{rows, total}=await repo.findPage({
        q: q.trim(),language,sort,order,page,limit,
    });
    return {data:rows, meta:{page,limit,total}};
}
async function getById(id) {
    const course = await repo.findById(id);
    if (!course) throw fail('notFound', 'Course not found.');
    return course;
}
async function create(input) {
    const now = new Date().toISOString();
    const course = {
        id: randomUUID(),
        ...pickAllowed(input),
        createdAt: now,
        updatedAt: now,
    };
    const result = await repo.insertIfCodeFree(course);
    if (!result.ok) throw failureFor(result.reason);
    return result.record;
}
async function update(id, input) {
    const changes = {
        ...pickAllowed(input),
        updatedAt: new Date().toISOString(),
    };
    const result = await repo.updateIfCodeFree(id, changes);
    if (!result.ok) throw failureFor(result.reason);
    return result.record;
}
async function remove(id) {
    const removed = await repo.remove(id);
    if (!removed) throw fail('notFound', 'Course not found.');
}
async function listEnrollments(courseId, query = {}) {
    const status = query.status ?? '';
    if (typeof status !== 'string' ||
        (status !== '' && !ENROLLMENT_STATUSES.includes(status))) {
        throw fail('validation', 'Invalid query.', {
        status: `status must be one of: ${ENROLLMENT_STATUSES.join(', ')}.`,
        });
    }
    await getById(courseId); 
    return enrollments.findByCourse(courseId, status || undefined);
}
async function getDetails(id,query={}) {
    const include = query.include ?? '';
    if (include !== '' && include !== 'external') {
        throw fail('validation', 'Invalid query.', { include: 'include must be external.' });
    }
    const course = await repo.findWithEnrollments(id);
    if (!course) throw fail('notFound', 'Course not found.');
    if (include === 'external') {
        course.external = course.topic ? await books.getBooksForSubject(course.topic) : null;
    }
    return course;
}
//post /api/courses/:id/enrollments
async function enrollStudent(courseId, studentId) {
    const course = await repo.findById(courseId);
    if (!course) throw fail('notFound', 'Course not found.');
    const student = await students.findById(studentId);
    if (!student) throw fail('validation', 'The student does not exist.', {
        studentId: 'The student does not exist.',
    });
    const result = await enrollments.enroll(studentId, courseId);
    if (!result.ok) throw fail('conflict', 'This course has no free seats.');
    return result.record;
}
function readDate(raw, name, problems) {
    if (raw === undefined || raw === '') return null;
    const time = typeof raw === 'string' ? Date.parse(raw) : NaN;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(time)) {
        problems[name] = `${name} must be a date in the format YYYY-MM-DD.`;
        return null;
    }
    return new Date(time).toISOString();
}
//get /api/reports/course-grades?from=YYYY-MM-DD&to=YYYY-MM-DD
async function courseGradesReport(query = {}) {
    const problems = {};
    const from = readDate(query.from, 'from', problems);
    const to = readDate(query.to, 'to', problems);
    if (from && to && from > to) {
        problems.to = 'to must be on or after from.';
    }
    if (Object.keys(problems).length > 0) {
        throw fail('validation', 'Invalid query.', problems);
    }
    return repo.courseGradesReport({ from, to });
}
// GET /api/external/books?subject=
async function externalBooks(query = {}) {
    if (typeof query.subject !== 'string') {
        throw fail('validation', 'Invalid query.', { subject: 'subject is required.' });
    }
    return books.getBooksForSubject(query.subject);
}
module.exports = {
    LANGUAGES,
    SORT_FIELDS,
    ORDERS,
    list,
    getById,
    create,
    update,
    remove,
    listEnrollments,
    getDetails,
    enrollStudent,
    courseGradesReport,
    externalBooks
};