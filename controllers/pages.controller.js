const courses = require('../services/courses.service');
//get /
async function home(req, res) {
  const {meta} = await courses.list({});
  res.render('home', { count: meta.total });
}
//get /about
function about(req, res) {
  res.render('about');
}
module.exports = { home, about };