const courses=require('../services/courses.service');
const BLANK_FORM={
    code:'',
    title:'',
    credits:'',
    trimester:'',
    language:'en',
    capacity:'',
    notes:'',
};
//get /courses
async function list(req, res) {
    const query = req.query;
    const {data: items} = await courses.list(query);
    res.render('courses/list', {
        items,
        query: {
        q: query.q ?? '',
        language: query.language ?? '',
        sort: query.sort ?? 'code',
        order: query.order ?? 'asc',
        },
        languages: courses.LANGUAGES,
        sortFields: courses.SORT_FIELDS,
        msg: query.msg ?? '',
    });
}
// /courses/new
function showNew(req, res) {
    res.render('courses/form', {
        mode: 'create',
        action: '/courses',
        values: BLANK_FORM,
        errors: {},
    });
}
//get /courses/:id
function show(req, res) {
    res.render('courses/show', {
        item: res.locals.item,
        msg: req.query.msg ?? '',
    });
}
//get /courses/:id/edit
function showEdit(req, res) {
    const item = res.locals.item;
    res.render('courses/form', {
        mode: 'edit',
        action: `/courses/${item.id}`,
        values: item,
        errors: {},
    });
}
function keepFormOnConflict(req) {
    return (err) => {
        if (err.type === 'conflict') {
        err.view = 'courses/form';
        err.values = req.body;
        err.details = { code: 'This code is already used by another course.' };
        }
        throw err;
    };
}
//post /courses
async function create(req, res) {
    const course = await courses.create(req.validated).catch(keepFormOnConflict(req));
    res.redirect(303, `/courses/${course.id}?msg=created`);
}
//post /courses/:id
async function update(req, res) {
  const course = await courses.update(req.params.id, req.validated).catch(keepFormOnConflict(req));
  res.redirect(303, `/courses/${course.id}?msg=updated`);
}
//post /courses/:id/delete
async function remove(req, res) {
  await courses.remove(req.params.id);
  res.redirect(303, '/courses?msg=deleted');
}
//get /api/courses 
async function apiList(req, res) {
  res.json(await courses.list(req.query));
}
//get /api/courses/:id?include=external
async function apiShow(req, res) {
    res.json(await courses.getDetails(req.params.id, req.query));
}
//post /api/courses
async function apiCreate(req,res){
    const course=await courses.create(req.validated);
    res.status(201).location(`/api/courses/${course.id}`).json(course);
}
//put /api/courses/:id
async function apiUpdate(req, res) {
    res.json(await courses.update(req.params.id, req.validated));
}
//delte /api/courses/:id: 204 on success, 409 if enrollments reference it
async function apiRemove(req, res) {
    await courses.remove(req.params.id);
    res.status(204).end();
}
//get /api/courses/:id/enrollments?status=
async function apiEnrollments(req, res) {
    res.json(await courses.listEnrollments(res.locals.item.id, req.query));
}
//post /api/courses/:id/enrollments
async function apiEnroll(req, res) {
    const enrollment = await courses.enrollStudent(req.params.id, req.validated.studentId);
    res.status(201)
        .location(`/api/courses/${req.params.id}/enrollments/${enrollment.id}`)
        .json(enrollment);
}
//get /api/reports/course-grades
async function apiGradesReport(req,res){
    res.json(await courses.courseGradesReport(req.query));
}
//get /api/external/books?subject=
async function apiExternalBooks(req, res) {
  res.json(await courses.externalBooks(req.query));
}
module.exports = {list,showNew,show,showEdit, create,update, remove,apiList,apiShow , apiCreate,apiUpdate,apiRemove,apiEnrollments, apiEnroll, apiGradesReport, apiExternalBooks};