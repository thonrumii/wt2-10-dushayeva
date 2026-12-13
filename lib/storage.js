const fs=require('node:fs/promises');
const path=require('node:path');
const crypto=require('node:crypto');
const DATA_DIR=path.join(__dirname,'..','data');
const HISTORY_FILE=path.join(DATA_DIR, 'history.json');
const TEMP_FILE=`${HISTORY_FILE}.tmp`;

class CorruptedHistoryError extends Error {
    constructor(message='History storage file is corrupted'){
        super(message);
        this.name='CorruptedHistoryError';
        this.statusCode=500;
    }
}

let queue=Promise.resolve();

function enqueue(task){
    const nextTask=queue.then(task,task);
    queue=nextTask.catch(()=>{});
    return nextTask;
}
async function writeHistoryAtomically(records){
    await fs.mkdir(DATA_DIR,{recursive:true});
    await fs.writeFile(TEMP_FILE,`${JSON.stringify(records,null,2)}\n`,'utf8');
    await fs.rename(TEMP_FILE, HISTORY_FILE)
}
async function readAllHistory(){
    let raw;
    try{
        raw=await fs.readFile(HISTORY_FILE, 'UTF8');
    }catch(err){
        if(err.code!=='ENOENT') throw err;
        await writeHistoryAtomically([]);
        return [];
    }
    if(raw.trim()===''){
        return [];
    }
    let parsed;
    try{
        parsed=JSON.parse(raw);
    }catch(err){
        console.error('failed to parse data/history.json: ', err.message);
        throw new CorruptedHistoryError();
    }
    if(!Array.isArray(parsed)){
        console.error('data/history.json root is not an array');
        throw new CorruptedHistoryError();
    }
    return parsed;
}
function appendHistoryRecord(input, result){
    return enqueue(async()=>{
        const existing= await readAllHistory();
        const record={
            id:crypto.randomUUID(),
            input,
            result,
            createdAt:new Date().toISOString(),
        };
        await writeHistoryAtomically([...existing,record]);
        return record;
    });
}
function getHistory({limit=20}={}){
    return enqueue(async ()=>{
        const items=await readAllHistory();
        return [...items].reverse().slice(0,limit);
    })
}
function clearHistory(){
    return enqueue(()=>writeHistoryAtomically([]));
}
module.exports={CorruptedHistoryError, appendHistoryRecord, getHistory, clearHistory,};