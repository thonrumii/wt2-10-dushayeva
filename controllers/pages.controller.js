const courses = require('../services/courses.service');
//get /
async function home(req, res) {
  const all = await courses.list({});
  res.render('home', { count: all.length });
}
//get /about
function about(req, res) {
  res.render('about');
}
module.exports = { home, about };