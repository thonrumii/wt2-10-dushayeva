const express= require('express');
const controller= require('../controllers/courses.controller');
const {loadCourse}= require('../middlewares/load-item');
const {validate}= require('../middlewares/validate');
const {courseSchema}= require('../middlewares/courses.schema');
const router=express.Router();
//shown again after an error
function createFormContext(req, res, next) {
    res.locals.mode = 'create';
    res.locals.action = '/courses';
    next();
}
function editFormContext(req, res, next) {
  res.locals.mode = 'edit';
  res.locals.action = `/courses/${req.params.id}`;
  next();
}
const checkForm=validate(courseSchema,{view:'courses/form'});
router.get('/', controller.list);
router.get('/new', controller.showNew);
router.post('/', createFormContext, checkForm, controller.create);
router.get('/:id', loadCourse, controller.show);
router.get('/:id/edit', loadCourse, controller.showEdit);
router.post('/:id', loadCourse, editFormContext, checkForm, controller.update);
router.post('/:id/delete', loadCourse, controller.remove);

module.exports = router;


