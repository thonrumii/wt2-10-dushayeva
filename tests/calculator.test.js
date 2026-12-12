const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateGPA, mapPercentageToGrade } = require('../lib/calculator.js');

test('typical case 1: hand-calculated multi-course gpa',()=>{
    const res=calculateGPA([
        {credits:5, percentage:96},
        {credits:5, percentage:82},
        {credits:4, percentage:72},
    ]);

    assert.equal(res.totalCredits, 14);
    assert.equal(res.gpa, 3.17);
    assert.equal(res.courses[0].letter, 'A');
    assert.equal(res.courses[1].letter, 'B');
    assert.equal(res.courses[2].letter, 'C+');
});

test('typical case 2: mixed passing grades', ()=>{
    const res=calculateGPA([
        {credits:6, percentage:91},
        {credits:4, percentage:52},
        {credits:5, percentage:18},
    ]);

    assert.equal(res.totalCredits, 15);
    assert.equal(res.gpa, 1.73);
    assert.equal(res.category, 'satisfactory');
});

test('boundary: 94 is A- and 95 is A', ()=>{
    assert.deepEqual(mapPercentageToGrade(94), {
        letter:'A-',
        points:3.67,
        category:'excellent',
    });
    assert.deepEqual(mapPercentageToGrade(95),{
        letter:'A',
        points:4.0,
        category:'excellent',
    });
});

test('boundary: 50 is D and 49 is FX', () => {
    assert.equal(mapPercentageToGrade(50).letter, 'D');
    assert.equal(mapPercentageToGrade(50).points, 1.0);
    assert.equal(mapPercentageToGrade(49).letter, 'FX');
    assert.equal(mapPercentageToGrade(49).points, 0);
});

test('boundary: 25 is FX and 24 is F', () => {
    assert.equal(mapPercentageToGrade(25).letter, 'FX');
    assert.equal(mapPercentageToGrade(25).points, 0);
    assert.equal(mapPercentageToGrade(24).letter, 'F');
    assert.equal(mapPercentageToGrade(24).points, 0);
});

test('category coverage across AITU bands', () => {
    assert.equal(mapPercentageToGrade(87).letter, 'B+');
    assert.equal(mapPercentageToGrade(77).letter, 'B-');
    assert.equal(mapPercentageToGrade(67).letter, 'C');
    assert.equal(mapPercentageToGrade(62).letter, 'C-');
    assert.equal(mapPercentageToGrade(57).letter, 'D+');
});

test('overall category thresholds',()=>{
    assert.equal(calculateGPA([{credits:1, percentage:95}]).category, 'excellent'); // 4.0
    assert.equal(calculateGPA([{credits:1, percentage:85}]).category, 'good');      // 3.33
    assert.equal(calculateGPA([{credits:1, percentage:67}]).category, 'satisfactory'); // 2.0
    assert.equal(calculateGPA([{credits:1, percentage:52}]).category, 'passing_low'); // 1.0
    assert.equal(calculateGPA([{credits:1, percentage:30}]).category, 'fail'); 
});

test('invalid input is rejected', ()=>{
    assert.throws(()=>calculateGPA([]));
    assert.throws(()=>mapPercentageToGrade(101),RangeError);
});