function isEmptyString(val){
    return val === undefined || val===null || String(val).trim()==='';
}

function parseNumberField(rawValue){
    if (isEmptyString(rawValue)){
        return {present:false, num:NaN, raw:String(rawValue ?? '')};
    }
    const raw=String(rawValue).trim();
    const num=/^\d+(\.\d+)?$/.test(raw)?Number(raw):NaN;
    return {present:true, num, raw};
}

function extractCoursesFromInput(input){
    if (Array.isArray(input?.courses)){
        return input.courses;
    }
    const params=input instanceof URLSearchParams
    ? input :input && typeof input.get==='function'
    ? input : null;
    if(params){
        const creditsList=params.getAll('credits');
        const pctList=params.getAll('percentage');
        const count=Math.max(creditsList.length, pctList.length);
        if(count===0){
            return [{credits:'', percentage:''}];
        }
        const items=[];
        for(let i=0; i<count;i+=1){
            items.push({
                credits:creditsList[i]??'',
                percentage:pctList[i]??'',
            });
        }
        return items;
    }
    if(input &&('credits' in input || 'percentage' in input)){
        const cArr=Array.isArray(input.credits) ? input.credits : [input.credits];
        const pArr=Array.isArray(input.percentage) ? input.percentage : [input.percentage];
        const count = Math.max(cArr.length, pArr.length);
        const items=[];
        for(let i=0;i<count;i++){
            items.push({
                credits:cArr[i] ??'',
                percentage:pArr[i]??'',
            });
        }
        return items;
    }
    return [{credits:'', percentage:''}];
}

function validateGPAInput(rawInput){
    const errors={};
    const rawCourses=extractCoursesFromInput(rawInput);
    const normalizedCourses=[];
    const parsedCourses=[];
    rawCourses.forEach((course,idx)=>{
        const cCheck=parseNumberField(course.credits);
        const pCheck=parseNumberField(course.percentage);
        normalizedCourses.push({
            credits:cCheck.raw,
            percentage:pCheck.raw,
        });
        const isBlankRow=!cCheck.present && !pCheck.present;
        if(isBlankRow && rawCourses.length>1) return;
        const creditKey=rawCourses.length ===1 ? 'credits':`course_${idx+1}_credits`;
        const pctKey=rawCourses.length===1 ? 'percentage':`course_${idx+1}_percentage`;
        let creditValid=true;
        if(!cCheck.present){
            errors[creditKey]='credits are required.';
            creditValid=false;
        } else if (!Number.isFinite(cCheck.num)||cCheck.num<1||cCheck.num>10){
            errors[creditKey]='credits must be a number between 1 and 10.';
            creditValid=false;
        }
        let pctValid = true;
        if (!pCheck.present) {
            errors[pctKey] = 'percentage is required.';
            pctValid = false;
        } else if (!Number.isFinite(pCheck.num) || pCheck.num < 0 || pCheck.num > 100) {
            errors[pctKey] = 'percentage must be between 0 and 100.';
            pctValid = false;
        }
        if(creditValid&&pctValid){
            parsedCourses.push({
                credits:cCheck.num,
                percentage:pCheck.num,
            });
        }
    });
    if(parsedCourses.length===0 && Object.keys(errors).length===0){
        errors.courses='enter at least one course.';
    }
    const ok=Object.keys(errors).length===0;
    return{
        ok,
        values:{
            courses:normalizedCourses,
        },
        errors,
        data:ok? {courses:parsedCourses}:null,
    };
}
module.exports={validateGPAInput,};