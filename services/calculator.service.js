const {calculateGPA}= require('../lib/calculator');
const MAX_COURSES= 20;
function asList(value) {
    if (value === undefined) return [];
    return Array.isArray(value)? value:[value];
}
function parseNumber(raw) {
    if (raw=== undefined || raw=== null || String(raw).trim() === '') {
        return {present: false,num: NaN,raw: ''};
    }
    const text=String(raw).trim();
    const num= /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
    return { present: true, num, raw: text };
}
//bad input is returned not thrown
//controller can show the form again with the typed values
function evaluate(query = {}) {
    const creditsList= asList(query.credits);
    const pctList= asList(query.percentage);
    const count= Math.max(creditsList.length,pctList.length);
    if (count > MAX_COURSES) {
        return {
        ok: false,
        values: [],
        errors: {courses: `At most ${MAX_COURSES} courses can be calculated at once.`},
        result: null,
        };
    }
    const values=[];
    const errors={};
    const valid=[];
    const single=count===1;
    for (let i= 0; i<count; i++) {
        const c=parseNumber(creditsList[i]);
        const p=parseNumber(pctList[i]);
        values.push({credits: c.raw, percentage: p.raw});
        if (!c.present && !p.present && count > 1) continue;
        const creditKey = single ? 'credits' : `course_${i + 1}_credits`;
        const pctKey = single ? 'percentage' : `course_${i + 1}_percentage`;
        let rowOk = true;
        if (!c.present) {
        errors[creditKey] = 'credits are required.';
        rowOk = false;
        } else if (!Number.isFinite(c.num) || c.num < 1 || c.num > 10) {
        errors[creditKey] = 'credits must be a number between 1 and 10.';
        rowOk = false;
        }
        if (!p.present) {
        errors[pctKey] = 'percentage is required.';
        rowOk = false;
        } else if (!Number.isFinite(p.num) || p.num < 0 || p.num > 100) {
        errors[pctKey] = 'percentage must be between 0 and 100.';
        rowOk = false;
        }
        if (rowOk) valid.push({credits: c.num, percentage: p.num});
    }
    if (valid.length === 0 && Object.keys(errors).length === 0) {
        errors.courses = 'Enter at least one course.';
    }
    if (Object.keys(errors).length > 0) {
        return {ok:false,values, errors, result:null};
    }
    return {ok:true, values, errors:{}, result:calculateGPA(valid)};
}

module.exports = {evaluate, MAX_COURSES};