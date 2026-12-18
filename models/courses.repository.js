const fs=require('node:fs/promises');
const path=require('node:path');
const DATA_FILE = path.join(__dirname,'..', 'data', 'courses.json');
const TEMP_FILE=`${DATA_FILE}.tmp`;

class CorruptedDataError extends Error {
    constructor(message='courses.json file is corrupted'){
        super(message);
        this.name='CorruptedDataError';
        this.type='corrupted';
    }
}
let queue=Promise.resolve();

function enqueue(task){
    const next=queue.then(task, task);
    queue=next.catch(()=>{});
    return next;
}

async function readAll(){
    let raw;
    try{
        raw = await fs.readFile(DATA_FILE,'utf8');
    } catch(err){
        if(err.code==='ENOENT')return [];
        throw err;
    }
    if(raw.trim()==='')return [];

    let parsed;
    try{
        parsed=JSON.parse(raw);
    }catch(err){
        throw new CorruptedDataError();
    }
    if(!Array.isArray(parsed)){
        throw new CorruptedDataError('courses.json root is not an array');
    }
    return parsed;
}

async function writeAll(records){
    await fs.mkdir(path.dirname(DATA_FILE), {recursive:true});
    await fs.writeFile(TEMP_FILE,`${JSON.stringify(records,null,2)}\n`,'utf8');
    await fs.rename(TEMP_FILE,DATA_FILE);
}

function findAll(){
    return enqueue(()=>readAll());
}
function findById(id){
    return enqueue(async()=>{
        const records = await readAll();
        return records.find((c)=>c.id===id)??null;
    });
}
function findByCode(code){
    return enqueue(async()=>{
        const records=await readAll();
        return records.find((c)=>c.code===code)??null;
    });
}

function insertIfCodeFree(course){
    return enqueue(async()=>{
        const records= await readAll();
        if(records.some((c)=>c.code===course.code)){
            return{ok:false, reason:'duplicateCode'};
        }
        await writeAll([...records, course]);
        return {ok:true, record:course};
    });
}

function updateIfCodeFree(id, changes){
    return enqueue(async()=>{
        const records=await readAll();
        const index=records.findIndex((c)=>c.id===id);
        if(index===-1){
            return {ok:false, reason:'notFound'};
        }
        if(changes.code!==undefined && records.some((c,i)=>i!==index && c.code===changes.code)){
            return{ok:false, reason:'duplicateCode'};
        }
        const updated={
            ...records[index],
            ...changes,
            id:records[index].id,
            createdAt:records[index].createdAt,
        };
        records[index]=updated;
        await writeAll(records);
        return {ok:true, record:updated};
    });
}

function remove(id){
    return enqueue(async()=>{
        const records=await readAll();
        const remaining=records.filter((c)=>c.id!==id);
        if(remaining.length===records.length){return false;}
        await writeAll(remaining);
        return true;
    });
}

module.exports={
    CorruptedDataError,
    findAll,
    findByCode,
    findById,
    insertIfCodeFree,
    updateIfCodeFree,
    remove,
};