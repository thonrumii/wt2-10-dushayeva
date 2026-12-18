const express=require('express');
const calc=require('../controllers/calculator.controller');
const router=express.Router();
router.get('/', calc.show);

module.exports= router;