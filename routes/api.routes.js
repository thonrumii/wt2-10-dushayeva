const express=require('express');
const courses=require('../controllers/courses.controller');
const{loadCourse}=require('../middlewares/load-item');
const calc=require('../controllers/calculator.controller');
const router=express.Router();
router.get('/courses', courses.apiList);
router.get('/courses/:id',loadCourse,courses.apiShow);
router.get('/calculate', calc.apiCalculate);
module.exports=router;