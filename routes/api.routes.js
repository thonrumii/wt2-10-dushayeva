const express=require('express');
const courses=require('../controllers/courses.controller');
const{loadCourse}=require('../middlewares/load-item');
const calc=require('../controllers/calculator.controller');
const {validate}=require('../middlewares/validate');
const {courseSchema}=require('../middlewares/courses.schema');
const { enrollmentSchema } = require('../middlewares/enrollment.schema');
const checkEnrollment=validate(enrollmentSchema);
const router=express.Router();
const checkJson=validate(courseSchema);
router.get('/courses', courses.apiList);
router.post('/courses',checkJson,courses.apiCreate);
router.get('/courses/:id',courses.apiShow);
router.put('/courses/:id',checkJson,courses.apiUpdate);
router.post('/courses/:id/enrollments',loadCourse,checkEnrollment,courses.apiEnroll);
router.delete('/courses/:id', courses.apiRemove);
router.get('/courses/:id/enrollments', loadCourse,courses.apiEnrollments)
router.get('/calculate', calc.apiCalculate);
module.exports=router;