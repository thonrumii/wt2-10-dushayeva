const {randomUUID}=require('node:crypto');
const repo=require('../models/courses.repository.js');
const LANGUAGES=['en','kz','ru'];
const SORT_FIELDS=['code', 'title', 'credits', 'trimester'];
const ORDERS=['asc','desc'];
const SEARCH_FIELDS=['code','title','notes'];
const FIELDS=['code','title','credits','trimester','language','capacity','notes'];
const NUMERIC_FIELDS=['credits','trimester','capacity'];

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
        if((key==='title'||key==='notes')&&typeof value==='string')value=value.trim();
        data[key]=value;
    }
    return data;
}

function failureFor(reason) {
    if (reason === 'notFound') return fail('notFound', 'Course not found.');
    if (reason === 'duplicateCode') return fail('conflict', 'A course with this code already exists.');
    throw new Error(`Unexpected repository reason: ${reason}`);
}

function comparator(field, order) {
    const direction = order === 'desc' ? -1 : 1;
    return (a, b) => {
        const x = a[field];
        const y = b[field];
        const diff = typeof x === 'number' ? x - y : String(x).localeCompare(String(y));
        return diff * direction;
    };
}

async function list(query = {}) {
    const q = query.q ?? '';
    const language = query.language ?? '';
    const sort = query.sort || 'code';
    const order = query.order || 'asc';
    const problems = {};
    if (typeof q !== 'string') problems.q = 'q must be a single value.';
    if (language !== '' && !LANGUAGES.includes(language)) {
        problems.language = `language must be one of: ${LANGUAGES.join(', ')}.`;
    }
    if (!SORT_FIELDS.includes(sort)) {
        problems.sort = `sort must be one of: ${SORT_FIELDS.join(', ')}.`;
    }
    if (!ORDERS.includes(order)) {
        problems.order = 'order must be asc or desc.';
    }
    if (Object.keys(problems).length > 0) {
        throw fail('validation', 'Invalid query.', problems);
    }
    const needle = q.trim().toLowerCase();
    const all = await repo.findAll();
    const matched = all.filter((c) => {
        if (language && c.language !== language) return false;
        if (!needle) return true;
        return SEARCH_FIELDS.some(
        (field) => typeof c[field] === 'string' && c[field].toLowerCase().includes(needle)
        );
    });
    return matched.sort(comparator(sort, order));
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
module.exports = {
    LANGUAGES,
    SORT_FIELDS,
    ORDERS,
    list,
    getById,
    create,
    update,
    remove,
};