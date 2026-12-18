const {evaluate}=require('../services/calculator.service');
const BLANK_ROWS = Array.from({ length: 5 }, () => ({ credits: '', percentage: '' }));
//get /calculator
function show(req, res) {
  if (Object.keys(req.query).length === 0) {
    return res.render('calculator', {rows:BLANK_ROWS,errors:{},result:null});
  }
  const outcome=evaluate(req.query);
  const rows= outcome.values.length > 0 ? outcome.values:BLANK_ROWS;
  if (!outcome.ok) {
    return res.status(400).render('calculator',{ rows,errors:outcome.errors, result: null});
  }
  res.render('calculator',{rows,errors:{},result:outcome.result });
}
//get /api/calculate
function apiCalculate(req, res) {
  const outcome= evaluate(req.query);
  if (!outcome.ok) {
    const err= new Error('Invalid input.');
    err.type= 'validation';
    err.details= outcome.errors;
    throw err;
  }
  res.json(outcome.result);
}
module.exports = { show, apiCalculate };