const test=require('node:test');
const assert=require('node:assert/strict');
const {validate}=require('../middlewares/validate');
const {courseSchema}=require('../middlewares/courses.schema');

function run(body){
    let outcome='none';
    validate(courseSchema,{view:'courses/form'})({body}, {}, (err)=>{
        outcome=err||'passed';
    });
    return outcome;
}

const good={
    code:'WT1208', title:'Web Technologies 2', credits:'5', trimester:'4', language:'en',capacity:'30',
};

test('a valid form passes', () => {
    assert.equal(run(good), 'passed');
});


test('all bad fields are reported together, with the view attached', () => {
    const err = run({ ...good, code: 'x', title: '', credits: '11' });
    assert.equal(err.type, 'validation');
    assert.deepEqual(Object.keys(err.details).sort(), ['code', 'credits', 'title']);
    assert.equal(err.view, 'courses/form');
});

test('a fraction is rejected for an integer field', () => {
  const err = run({ ...good, credits: '2.5' });
  assert.ok(err.details.credits);
});

test('hex notation is rejected', () => {
  const err = run({ ...good, capacity: '0x1F' });
  assert.ok(err.details.capacity);
});

test('an unknown language is rejected', () => {
  const err = run({ ...good, language: 'fr' });
  assert.ok(err.details.language);
});

test('a repeated field is rejected', () => {
  const err = run({ ...good, title: ['A', 'B'] });
  assert.ok(err.details.title);
});

test('an unsupported schema type fails when the middleware is created', () => {
  assert.throws(() => validate({ x: { type: 'bogus' } }));
});