const express=require('express');
const pages=require('../controllers/pages.controller');
const router= express.Router();
router.get('/', pages.home);
router.get('/about', pages.about);
module.exports= router;