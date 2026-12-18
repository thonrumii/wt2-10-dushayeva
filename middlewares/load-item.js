const courses = require('../services/courses.service');

async function loadCourse(req, res, next) {
    res.locals.item = await courses.getById(req.params.id);
    next();
}

module.exports = { loadCourse };